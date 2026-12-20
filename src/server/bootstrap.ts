import { transaction, type Connection } from "./db";
import { type SessionUser } from "./auth";
import { INITIAL_SETTINGS } from "../lib/mock-data";

export async function loadWorkspace(user: SessionUser) {
  return transaction(async (tx) => {
    const all = async (table: string, where = "", params: unknown[] = []) =>
      (await tx.query(`SELECT * FROM ${table} ${where}`, params)).rows;
    const admin = user.role === "admin";
    const doctor = user.role === "doctor";
    const own = doctor ? '"doctorId"=$1' : '"patientId"=$1';
    const ownId = doctor ? user.doctorId : user.patientId;
    const doctors = (
      await tx.query(
        'SELECT d.*, (SELECT count(DISTINCT a."patientId")::int FROM appointments a WHERE a."doctorId"=d.id) AS "patientsCount" FROM doctors d WHERE d.active=true ORDER BY d.name',
      )
    ).rows;
    const patients = admin
      ? await all("patients", "ORDER BY name")
      : doctor
        ? await all(
            "patients",
            'WHERE id IN (SELECT "patientId" FROM appointments WHERE "doctorId"=$1) ORDER BY name',
            [user.doctorId],
          )
        : await all("patients", "WHERE id=$1", [user.patientId]);
    const appointments = await all(
      "appointments",
      `${admin ? "" : "WHERE " + own} ORDER BY date DESC,id`,
      admin ? [] : [ownId],
    );
    const prescriptions = await all(
      "prescriptions",
      `${admin ? "" : "WHERE " + own} ORDER BY date DESC,id`,
      admin ? [] : [ownId],
    );
    const invoices = doctor
      ? []
      : await all(
          "invoices",
          `${admin ? "" : 'WHERE "patientId"=$1'} ORDER BY date DESC,id`,
          admin ? [] : [user.patientId],
        );
    const beds = admin
      ? await all("beds", 'ORDER BY "wardName","bedNumber"')
      : [];
    const medicines =
      admin || doctor ? await all("medicines", "ORDER BY name") : [];
    const labOrders = await all(
      "lab_orders",
      `${admin ? "" : "WHERE " + own} ORDER BY date DESC,id`,
      admin ? [] : [ownId],
    );
    const settings =
      (
        await tx.query<{ data: unknown }>(
          "SELECT data FROM settings WHERE id=1",
        )
      ).rows[0]?.data || INITIAL_SETTINGS;
    return {
      user,
      doctors,
      patients,
      appointments,
      prescriptions,
      invoices,
      beds,
      medicines,
      labOrders,
      settings,
    };
  });
}
export async function createAccount(
  tx: Connection,
  input: unknown,
  actorId: string | null,
  requestId?: string,
) {
  const { userSchema } = await import("./validation");
  const { hashPassword, audit } = await import("./auth");
  const { insert } = await import("./db");
  const { randomUUID } = await import("node:crypto");
  const { password, ...data } = userSchema.parse(input);
  const user = await insert<Record<string, unknown>>(tx, "users", {
    id: randomUUID(),
    ...data,
    passwordHash: await hashPassword(password),
  });
  await audit(tx, actorId, "user.created", String(user.id), requestId);
  delete user.passwordHash;
  return user;
}
