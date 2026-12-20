import { randomUUID } from "node:crypto";
import { transaction, insert, type Connection, type Row } from "./db";
import { audit, requireRole, type SessionUser } from "./auth";
import { ApiError } from "./http";
import { actionSchema } from "./validation";
import type {
  Appointment,
  Doctor,
  HospitalBed,
  LabTestOrder,
  Patient,
} from "../lib/types";

type LinkedAppointment = Appointment & { patientId: string };
type LinkedBed = HospitalBed & {
  patientId: string | null;
  doctorId: string | null;
};
type LinkedLab = LabTestOrder & { patientId: string; doctorId: string };
const today = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Karachi" });
async function one<T>(
  tx: Connection,
  sql: string,
  params: unknown[],
  message = "Record not found.",
): Promise<T> {
  const result = (await tx.query<T>(sql, params)).rows[0];
  if (!result) throw new ApiError(404, message);
  return result;
}
async function invoice(
  tx: Connection,
  patient: Patient,
  doctor: Doctor,
  source: Row,
  category: string,
  amount: number,
  date: string,
  paymentMethod = "Cash",
) {
  // A selected payment method is never proof of payment. Staff must reconcile it.
  return insert(tx, "invoices", {
    id: `INV-${randomUUID()}`,
    patientId: patient.id,
    patientName: patient.name,
    doctorName: doctor.name,
    ...source,
    category,
    amount,
    date,
    status: "Pending",
    paymentMethod,
  });
}
async function assignedPatient(
  tx: Connection,
  user: SessionUser,
  patientId: string,
) {
  if (
    user.role === "doctor" &&
    !(
      await tx.query(
        'SELECT id FROM appointments WHERE "patientId"=$1 AND "doctorId"=$2 LIMIT 1',
        [patientId, user.doctorId],
      )
    ).rows.length
  )
    throw new ApiError(403, "This patient is not assigned to you.");
}
export async function performAction(
  user: SessionUser,
  input: unknown,
  requestId: string,
) {
  const command = actionSchema.parse(input);
  return transaction(async (tx) => {
    let result: unknown;
    let entityId: string | undefined;
    switch (command.action) {
      case "addDoctor": {
        requireRole(user, "admin");
        entityId = randomUUID();
        result = await insert(tx, "doctors", {
          id: entityId,
          ...command.data,
          rating: 0,
          patientsCount: 0,
          avatarColor: "bg-teal-700",
        });
        break;
      }
      case "removeDoctor": {
        requireRole(user, "admin");
        await one(
          tx,
          "SELECT id FROM doctors WHERE id=$1 AND active=true FOR UPDATE",
          [command.id],
        );
        if (
          (
            await tx.query(
              'SELECT id FROM appointments WHERE "doctorId"=$1 AND status=$2 LIMIT 1',
              [command.id, "Scheduled"],
            )
          ).rows.length ||
          (
            await tx.query('SELECT id FROM beds WHERE "doctorId"=$1 LIMIT 1', [
              command.id,
            ])
          ).rows.length
        )
          throw new ApiError(
            409,
            "Resolve scheduled appointments and admitted patients before deactivating this doctor.",
          );
        await tx.query("UPDATE doctors SET active=false WHERE id=$1", [
          command.id,
        ]);
        await tx.query(
          'DELETE FROM sessions WHERE "userId" IN (SELECT id FROM users WHERE "doctorId"=$1)',
          [command.id],
        );
        entityId = command.id;
        break;
      }
      case "addPatient": {
        requireRole(user, "admin");
        entityId = randomUUID();
        result = await insert(tx, "patients", {
          id: entityId,
          ...command.data,
          patientType: "Outpatient",
        });
        break;
      }
      case "bookAppointment": {
        requireRole(user, "admin", "patient");
        const data = command.data;
        // Patient identity and consultation prices always come from the server.
        const patientId =
          user.role === "patient" ? user.patientId : data.patientId;
        if (!patientId)
          throw new ApiError(
            400,
            "Select a registered patient before booking.",
          );
        const patient = await one<Patient>(
          tx,
          "SELECT * FROM patients WHERE id=$1 FOR UPDATE",
          [patientId],
        );
        const doctor = await one<Doctor>(
          tx,
          "SELECT * FROM doctors WHERE id=$1 AND active=true FOR UPDATE",
          [data.doctorId],
        );
        const day = new Date(data.date + "T12:00:00Z").toLocaleDateString(
          "en-US",
          { weekday: "short", timeZone: "Asia/Karachi" },
        );
        if (data.date < today())
          throw new ApiError(400, "Choose today or a future date.");
        if (
          !doctor.availableDays.includes(day) ||
          !doctor.slots.includes(data.timeSlot)
        )
          throw new ApiError(
            409,
            "The doctor is not available at that date and time.",
          );
        const [, hours, minutes, period] =
          data.timeSlot.match(/^(\d{1,2}):(\d{2}) (AM|PM)$/) || [];
        const slotHour = (Number(hours) % 12) + (period === "PM" ? 12 : 0);
        if (
          new Date(
            `${data.date}T${String(slotHour).padStart(2, "0")}:${minutes}:00+05:00`,
          ).valueOf() <= Date.now()
        )
          throw new ApiError(400, "Choose a future time slot.");
        entityId = randomUUID();
        result = await insert(tx, "appointments", {
          id: entityId,
          patientId,
          patientName: patient.name,
          patientPhone: patient.phone,
          doctorId: doctor.id,
          doctorName: doctor.name,
          specialty: doctor.specialty,
          date: data.date,
          timeSlot: data.timeSlot,
          reason: data.reason,
          fee: doctor.fee,
          status: "Scheduled",
        });
        await invoice(
          tx,
          patient,
          doctor,
          { appointmentId: entityId },
          "Consultation",
          doctor.fee,
          data.date,
          command.paymentMethod,
        );
        break;
      }
      case "updateStatus": {
        const appointment = await one<LinkedAppointment>(
          tx,
          "SELECT * FROM appointments WHERE id=$1 FOR UPDATE",
          [command.id],
        );
        if (
          user.role === "patient" &&
          (appointment.patientId !== user.patientId ||
            command.status !== "Cancelled")
        )
          throw new ApiError(403, "You may only cancel your own appointments.");
        if (user.role === "doctor" && appointment.doctorId !== user.doctorId)
          throw new ApiError(403, "This appointment is not assigned to you.");
        if (
          appointment.status !== "Scheduled" ||
          command.status === "Scheduled"
        )
          throw new ApiError(
            409,
            "Only scheduled appointments may be completed or cancelled.",
          );
        if (command.status === "Completed" && appointment.date > today())
          throw new ApiError(409, "A future visit cannot be completed.");
        if (
          command.status === "Cancelled" &&
          (
            await tx.query(
              'SELECT id FROM prescriptions WHERE "appointmentId"=$1',
              [command.id],
            )
          ).rows.length
        )
          throw new ApiError(
            409,
            "A visit with an issued prescription cannot be cancelled.",
          );
        await tx.query("UPDATE appointments SET status=$2 WHERE id=$1", [
          command.id,
          command.status,
        ]);
        if (command.status === "Completed")
          await tx.query(
            'UPDATE patients SET "lastVisit"=GREATEST("lastVisit",$2) WHERE id=$1',
            [appointment.patientId, today()],
          );
        if (command.status === "Cancelled") {
          // Keep the ledger entry. Paid invoices require a separately reconciled refund.
          await tx.query(
            'UPDATE invoices SET status=$2 WHERE "appointmentId"=$1 AND status=$3',
            [command.id, "Void", "Pending"],
          );
        }
        entityId = command.id;
        break;
      }
      case "addPrescription": {
        requireRole(user, "admin", "doctor");
        const appointment = await one<LinkedAppointment>(
          tx,
          "SELECT * FROM appointments WHERE id=$1 FOR UPDATE",
          [command.data.appointmentId],
        );
        if (user.role === "doctor" && appointment.doctorId !== user.doctorId)
          throw new ApiError(403, "This visit is not assigned to you.");
        if (appointment.status === "Cancelled" || appointment.date > today())
          throw new ApiError(
            409,
            "Prescriptions require an active or completed visit dated today or earlier.",
          );
        entityId = randomUUID();
        result = await insert(tx, "prescriptions", {
          id: entityId,
          ...command.data,
          patientId: appointment.patientId,
          doctorId: appointment.doctorId,
          patientName: appointment.patientName,
          doctorName: appointment.doctorName,
          date: today(),
        });
        await tx.query("UPDATE appointments SET status=$2 WHERE id=$1", [
          appointment.id,
          "Completed",
        ]);
        await tx.query(
          'UPDATE patients SET "lastVisit"=GREATEST("lastVisit",$2) WHERE id=$1',
          [appointment.patientId, today()],
        );
        break;
      }
      case "markPaid": {
        requireRole(user, "admin");
        await one(
          tx,
          "SELECT id FROM invoices WHERE id=$1 AND status=$2 FOR UPDATE",
          [command.id, "Pending"],
          "Pending invoice not found.",
        );
        await tx.query(
          'UPDATE invoices SET status=$2,"paidAt"=now() WHERE id=$1',
          [command.id, "Paid"],
        );
        entityId = command.id;
        break;
      }
      case "admitPatient": {
        requireRole(user, "admin");
        const patient = await one<Patient>(
          tx,
          "SELECT * FROM patients WHERE id=$1 FOR UPDATE",
          [command.patientId],
        );
        const doctor = await one<Doctor>(
          tx,
          "SELECT * FROM doctors WHERE id=$1 AND active=true FOR UPDATE",
          [command.doctorId],
        );
        const bed = await one<HospitalBed>(
          tx,
          "SELECT * FROM beds WHERE id=$1 FOR UPDATE",
          [command.bedId],
        );
        if (bed.status !== "Available")
          throw new ApiError(409, "This bed is no longer available.");
        await tx.query(
          'UPDATE beds SET status=$2,"patientId"=$3,"doctorId"=$4,"patientName"=$5,"assignedDoctor"=$6,"admittedDate"=$7 WHERE id=$1',
          [
            bed.id,
            "Occupied",
            patient.id,
            doctor.id,
            patient.name,
            doctor.name,
            today(),
          ],
        );
        await tx.query('UPDATE patients SET "patientType"=$2 WHERE id=$1', [
          patient.id,
          "Inpatient",
        ]);
        await invoice(
          tx,
          patient,
          doctor,
          { bedId: bed.id },
          "Ward & ICU",
          bed.dailyRate,
          today(),
        );
        entityId = bed.id;
        break;
      }
      case "dischargePatient": {
        requireRole(user, "admin");
        const bed = await one<LinkedBed>(
          tx,
          "SELECT * FROM beds WHERE id=$1 FOR UPDATE",
          [command.bedId],
        );
        if (bed.status !== "Occupied")
          throw new ApiError(409, "This bed has no admitted patient.");
        // First day is charged on admission; settle remaining calendar days on discharge.
        const days = Math.max(
          1,
          Math.ceil(
            (new Date(today()).valueOf() -
              new Date(bed.admittedDate!).valueOf()) /
              86400000,
          ),
        );
        if (days > 1) {
          const patient = await one<Patient>(
            tx,
            "SELECT * FROM patients WHERE id=$1",
            [bed.patientId],
          );
          const doctor = await one<Doctor>(
            tx,
            "SELECT * FROM doctors WHERE id=$1",
            [bed.doctorId],
          );
          await invoice(
            tx,
            patient,
            doctor,
            { bedId: bed.id },
            "Ward & ICU",
            bed.dailyRate * (days - 1),
            today(),
          );
        }
        await tx.query(
          'UPDATE patients SET "patientType"=$2,"lastVisit"=$3 WHERE id=$1',
          [bed.patientId, "Outpatient", today()],
        );
        await tx.query(
          'UPDATE beds SET status=$2,"patientId"=NULL,"doctorId"=NULL,"patientName"=NULL,"assignedDoctor"=NULL,"admittedDate"=NULL WHERE id=$1',
          [bed.id, "Available"],
        );
        entityId = bed.id;
        break;
      }
      case "toggleMaintenance": {
        requireRole(user, "admin");
        const bed = await one<HospitalBed>(
          tx,
          "SELECT * FROM beds WHERE id=$1 FOR UPDATE",
          [command.bedId],
        );
        if (bed.status === "Occupied")
          throw new ApiError(
            409,
            "Discharge the patient before scheduling maintenance.",
          );
        await tx.query("UPDATE beds SET status=$2 WHERE id=$1", [
          bed.id,
          bed.status === "Maintenance" ? "Available" : "Maintenance",
        ]);
        entityId = bed.id;
        break;
      }
      case "updateStock": {
        requireRole(user, "admin");
        const changed = await tx.query(
          "UPDATE medicines SET stock=stock+$2 WHERE id=$1 AND stock+$2>=0 RETURNING id",
          [command.id, command.delta],
        );
        if (!changed.rows.length)
          throw new ApiError(409, "Medicine not found or insufficient stock.");
        entityId = command.id;
        break;
      }
      case "addMedicine": {
        requireRole(user, "admin");
        entityId = randomUUID();
        result = await insert(tx, "medicines", {
          id: entityId,
          ...command.data,
        });
        break;
      }
      case "updateLabStatus": {
        requireRole(user, "admin", "doctor");
        const lab = await one<LinkedLab>(
          tx,
          "SELECT * FROM lab_orders WHERE id=$1 FOR UPDATE",
          [command.id],
        );
        if (user.role === "doctor" && lab.doctorId !== user.doctorId)
          throw new ApiError(403, "This lab order is not assigned to you.");
        if (!(
          (lab.status === "Pending" && command.status === "In Progress") ||
          (lab.status === "In Progress" && command.status === "Ready")
        ))
          throw new ApiError(
            409,
            "Lab orders must progress from Pending to In Progress to Ready.",
          );
        await tx.query("UPDATE lab_orders SET status=$2 WHERE id=$1", [
          lab.id,
          command.status,
        ]);
        entityId = lab.id;
        break;
      }
      case "addLabOrder": {
        requireRole(user, "admin", "doctor");
        const data = command.data;
        if (user.role === "doctor" && data.doctorId !== user.doctorId)
          throw new ApiError(403, "Use your own doctor record.");
        await assignedPatient(tx, user, data.patientId);
        const patient = await one<Patient>(
          tx,
          "SELECT * FROM patients WHERE id=$1",
          [data.patientId],
        );
        const doctor = await one<Doctor>(
          tx,
          "SELECT * FROM doctors WHERE id=$1 AND active=true",
          [data.doctorId],
        );
        entityId = randomUUID();
        result = await insert(tx, "lab_orders", {
          id: entityId,
          ...data,
          patientName: patient.name,
          doctorName: doctor.name,
          status: "Pending",
        });
        await invoice(
          tx,
          patient,
          doctor,
          { labOrderId: entityId },
          "Lab & Pharmacy",
          data.cost,
          data.date,
        );
        break;
      }
      case "saveSettings": {
        requireRole(user, "admin");
        await tx.query(
          "INSERT INTO settings (id,data) VALUES (1,$1::jsonb) ON CONFLICT (id) DO UPDATE SET data=EXCLUDED.data",
          [JSON.stringify(command.data)],
        );
        entityId = "1";
        break;
      }
    }
    await audit(tx, user.id, command.action, entityId, requestId);
    return result ?? { success: true };
  });
}
