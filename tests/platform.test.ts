import { before, after, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { migrate } from "../scripts/migrate";
import { query, transaction, insert, closeDatabase } from "../src/server/db";
import {
  hashPassword,
  verifyPassword,
  signIn,
  requireUser,
  rateLimit,
  digest,
  type SessionUser,
} from "../src/server/auth";
import { createAccount, loadWorkspace } from "../src/server/bootstrap";
import { performAction } from "../src/server/actions";
import { ApiError, jsonBody } from "../src/server/http";
import { POST as loginRoute } from "../src/app/api/auth/login/route";
import { POST as passwordRoute } from "../src/app/api/auth/password/route";
import { POST as actionRoute } from "../src/app/api/actions/route";
import { GET as appointmentsRoute } from "../src/app/api/appointments/route";
import { GET as auditRoute } from "../src/app/api/audit/route";

process.env.DATABASE_URL = process.env.TEST_DATABASE_URL || "pglite://";
Object.assign(process.env, {
  NODE_ENV: "test",
  APP_ORIGIN: "http://localhost:3000",
});
const password = "Test-password-2026!";
let admin: SessionUser,
  doctor: SessionUser,
  patient: SessionUser,
  otherPatient: SessionUser;
let cookie = "";
let future = "";
let bookedId = "";
const request = (
  path: string,
  body?: unknown,
  token?: string,
  origin = "http://localhost:3000",
) =>
  new Request("http://localhost:3000" + path, {
    method: body === undefined ? "GET" : "POST",
    headers: {
      Origin: origin,
      "Content-Type": "application/json",
      ...(token ? { Cookie: token } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
const action = (user: SessionUser, input: unknown) =>
  performAction(user, input, randomUUID());
const count = async (table: string) =>
  Number(
    (await query<{ count: string }>(`SELECT count(*) FROM ${table}`)).rows[0]
      .count,
  );
before(async () => {
  await migrate();
  assert.equal(
    await count("users"),
    0,
    "Use an empty, dedicated test database.",
  );
  await transaction(async (tx) => {
    for (const id of ["d1", "d2"])
      await insert(tx, "doctors", {
        id,
        name: id === "d1" ? "Dr. One" : "Dr. Two",
        specialty: "General Physician",
        department: "General",
        qualification: "MBBS",
        experienceYears: 5,
        fee: 2500,
        rating: 0,
        patientsCount: 0,
        availableDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        slots: ["09:00 AM", "10:00 AM", "11:00 AM"],
        avatarColor: "bg-teal-700",
      });
    for (const id of ["p1", "p2", "p3"])
      await insert(tx, "patients", {
        id,
        name: "Same Name",
        phone: id === "p1" ? "03001111111" : "03002222222",
        age: 30,
        gender: "Other",
        bloodGroup: "Unknown",
        allergies: "Unknown",
        lastVisit: "2026-01-01",
        patientType: "Outpatient",
      });
    for (const id of ["b1", "b2"])
      await insert(tx, "beds", {
        id,
        bedNumber: id,
        wardName: "General",
        department: "General",
        status: "Available",
        dailyRate: 1000,
      });
    await insert(tx, "medicines", {
      id: "m1",
      name: "Sample medicine",
      category: "General",
      stock: 10,
      reorderLevel: 5,
      unitPrice: 100,
    });
    admin = (await createAccount(
      tx,
      { email: "admin@test.local", name: "Admin", password, role: "admin" },
      null,
    )) as unknown as SessionUser;
    doctor = (await createAccount(
      tx,
      {
        email: "doctor@test.local",
        name: "Doctor",
        password,
        role: "doctor",
        doctorId: "d1",
      },
      null,
    )) as unknown as SessionUser;
    patient = (await createAccount(
      tx,
      {
        email: "patient@test.local",
        name: "Patient",
        password,
        role: "patient",
        patientId: "p1",
      },
      null,
    )) as unknown as SessionUser;
    otherPatient = (await createAccount(
      tx,
      {
        email: "other@test.local",
        name: "Other",
        password,
        role: "patient",
        patientId: "p2",
      },
      null,
    )) as unknown as SessionUser;
    await insert(tx, "appointments", {
      id: "past1",
      patientId: "p1",
      doctorId: "d1",
      patientName: "Same Name",
      patientPhone: "03001111111",
      doctorName: "Dr. One",
      specialty: "General",
      date: "2026-01-01",
      timeSlot: "09:00 AM",
      reason: "Sample",
      status: "Completed",
      fee: 2500,
    });
    await insert(tx, "appointments", {
      id: "past2",
      patientId: "p2",
      doctorId: "d2",
      patientName: "Same Name",
      patientPhone: "03002222222",
      doctorName: "Dr. Two",
      specialty: "General",
      date: "2026-01-01",
      timeSlot: "10:00 AM",
      reason: "Sample",
      status: "Completed",
      fee: 2500,
    });
  });
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + 3);
  future = date.toISOString().slice(0, 10);
});
after(closeDatabase);

test("passwords use independent salts and verify only the correct password", async () => {
  const first = await hashPassword(password),
    second = await hashPassword(password);
  assert.notEqual(first, second);
  assert(!first.includes(password));
  assert.equal(await verifyPassword(password, first), true);
  assert.equal(await verifyPassword("wrong", first), false);
});
test("login rejects missing authentication, invalid credentials, role injection, and foreign origins", async () => {
  assert.equal(
    (
      await actionRoute(
        request("/api/actions", { action: "markPaid", id: "x" }),
      )
    ).status,
    401,
  );
  assert.equal(
    (
      await loginRoute(
        request("/api/auth/login", { email: admin.email, password: "wrong" }),
      )
    ).status,
    401,
  );
  assert.equal(
    (
      await loginRoute(
        request("/api/auth/login", {
          email: admin.email,
          password,
          role: "admin",
        }),
      )
    ).status,
    400,
  );
  assert.equal(
    (
      await loginRoute(
        request(
          "/api/auth/login",
          { email: admin.email, password },
          undefined,
          "https://foreign.invalid",
        ),
      )
    ).status,
    403,
  );
});
test("login sets HttpOnly session cookies and stores only token hashes", async () => {
  const response = await loginRoute(
    request("/api/auth/login", { email: admin.email, password }),
  );
  assert.equal(response.status, 200);
  const setCookie = response.headers.get("set-cookie")!;
  assert.match(setCookie, /HttpOnly/i);
  assert.match(setCookie, /SameSite=lax/i);
  cookie = setCookie.split(";")[0];
  const token = cookie.split("=")[1];
  assert.equal(
    (await query('SELECT * FROM sessions WHERE "tokenHash"=$1', [token])).rows
      .length,
    0,
  );
  assert.equal(
    (
      await query('SELECT * FROM sessions WHERE "tokenHash"=$1', [
        digest(token),
      ])
    ).rows.length,
    1,
  );
  assert.equal(
    (await requireUser(request("/", undefined, cookie))).id,
    admin.id,
  );
  const payload = await response.json();
  assert.equal(payload.user.passwordHash, undefined);
});
test("workspace data is scoped by profile IDs, even when patient names match", async () => {
  const first = await loadWorkspace(patient),
    second = await loadWorkspace(otherPatient),
    clinical = await loadWorkspace(doctor);
  assert.deepEqual(
    first.patients.map((p) => p.id),
    ["p1"],
  );
  assert.deepEqual(
    second.patients.map((p) => p.id),
    ["p2"],
  );
  assert.deepEqual(
    first.appointments.map((a) => a.id),
    ["past1"],
  );
  assert.deepEqual(
    second.appointments.map((a) => a.id),
    ["past2"],
  );
  assert.deepEqual(
    clinical.patients.map((p) => p.id),
    ["p1"],
  );
  assert.equal(clinical.invoices.length, 0);
  assert.equal(first.beds.length, 0);
  assert.equal(first.medicines.length, 0);
});
test("role permissions reject clinical and financial writes from patient accounts", async () => {
  for (const input of [
    { action: "markPaid", id: "x" },
    { action: "updateStock", id: "m1", delta: 1 },
    {
      action: "addMedicine",
      data: {
        name: "x",
        category: "x",
        stock: 1,
        reorderLevel: 1,
        unitPrice: 1,
      },
    },
    {
      action: "saveSettings",
      data: {
        clinicName: "x",
        tagline: "x",
        phone: "1234567",
        email: "x@y.com",
        address: "x",
        workingHours: "x",
      },
    },
  ])
    await assert.rejects(
      action(patient, input),
      (e: unknown) => e instanceof ApiError && e.status === 403,
    );
});
test("booking derives patient identity and fee on the server; payment method does not mark an invoice paid", async () => {
  const created = (await action(patient, {
    action: "bookAppointment",
    data: {
      patientId: "p2",
      patientName: "Spoofed",
      patientPhone: "0000000",
      doctorId: "d1",
      date: future,
      timeSlot: "09:00 AM",
      reason: "Sample",
      fee: 1,
      status: "Completed",
    },
    paymentMethod: "Card",
  })) as { id: string; patientId: string; fee: number };
  bookedId = created.id;
  assert.equal(created.patientId, "p1");
  assert.equal(created.fee, 2500);
  const invoice = (
    await query<{ status: string; amount: number }>(
      'SELECT * FROM invoices WHERE "appointmentId"=$1',
      [bookedId],
    )
  ).rows[0];
  assert.equal(invoice.status, "Pending");
  assert.equal(invoice.amount, 2500);
});
test("concurrent duplicate bookings produce one appointment and one invoice", async () => {
  const before = await count("invoices");
  const input = {
    action: "bookAppointment",
    data: {
      patientId: "p2",
      doctorId: "d1",
      date: future,
      timeSlot: "10:00 AM",
      reason: "Sample",
    },
    paymentMethod: "Cash",
  };
  const results = await Promise.allSettled([
    action(admin, input),
    action(admin, input),
  ]);
  assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
  assert.equal(await count("invoices"), before + 1);
});
test("invalid availability and malformed dates cannot create appointments", async () => {
  const before = await count("appointments");
  for (const data of [
    { date: future, timeSlot: "06:00 PM" },
    { date: "2026-02-30", timeSlot: "09:00 AM" },
    { date: "2000-01-01", timeSlot: "09:00 AM" },
  ])
    await assert.rejects(
      action(patient, {
        action: "bookAppointment",
        data: { doctorId: "d1", reason: "Sample", ...data },
        paymentMethod: "Cash",
      }),
    );
  assert.equal(await count("appointments"), before);
});
test("appointment transitions enforce ownership and forbid completing future visits", async () => {
  await assert.rejects(
    action(otherPatient, {
      action: "updateStatus",
      id: bookedId,
      status: "Cancelled",
    }),
  );
  await assert.rejects(
    action(patient, {
      action: "updateStatus",
      id: bookedId,
      status: "Completed",
    }),
  );
  await assert.rejects(
    action(admin, {
      action: "updateStatus",
      id: bookedId,
      status: "Completed",
    }),
  );
  await action(patient, {
    action: "updateStatus",
    id: bookedId,
    status: "Cancelled",
  });
  assert.equal(
    (
      await query<{ status: string }>(
        'SELECT status FROM invoices WHERE "appointmentId"=$1',
        [bookedId],
      )
    ).rows[0].status,
    "Void",
  );
  await assert.rejects(
    action(admin, {
      action: "updateStatus",
      id: bookedId,
      status: "Scheduled",
    }),
  );
});
test("stock adjustments are atomic and never become negative", async () => {
  await assert.rejects(
    action(admin, { action: "updateStock", id: "m1", delta: -11 }),
  );
  const result = await Promise.allSettled([
    action(admin, { action: "updateStock", id: "m1", delta: -7 }),
    action(admin, { action: "updateStock", id: "m1", delta: -7 }),
  ]);
  assert.equal(result.filter((r) => r.status === "fulfilled").length, 1);
  assert.equal(
    (
      await query<{ stock: number }>(
        "SELECT stock FROM medicines WHERE id=$1",
        ["m1"],
      )
    ).rows[0].stock,
    3,
  );
});
test("admission is transactional, prevents duplicate occupancy, and preserves invoices on discharge", async () => {
  await action(admin, {
    action: "admitPatient",
    bedId: "b1",
    patientId: "p1",
    doctorId: "d1",
  });
  const before = await count("invoices");
  await assert.rejects(
    action(admin, {
      action: "admitPatient",
      bedId: "b1",
      patientId: "p2",
      doctorId: "d2",
    }),
  );
  await assert.rejects(
    action(admin, {
      action: "admitPatient",
      bedId: "b2",
      patientId: "p1",
      doctorId: "d1",
    }),
  );
  await assert.rejects(
    action(admin, { action: "toggleMaintenance", bedId: "b1" }),
  );
  assert.equal(await count("invoices"), before);
  await action(admin, { action: "dischargePatient", bedId: "b1" });
  assert.equal(
    (
      await query<{ patientId: string | null; status: string }>(
        "SELECT * FROM beds WHERE id=$1",
        ["b1"],
      )
    ).rows[0].patientId,
    null,
  );
  assert.equal(
    (
      await query<{ patientType: string }>(
        "SELECT * FROM patients WHERE id=$1",
        ["p1"],
      )
    ).rows[0].patientType,
    "Outpatient",
  );
  assert.equal(await count("invoices"), before);
});
test("lab orders enforce assignment, state progression, and atomic billing", async () => {
  await assert.rejects(
    action(doctor, {
      action: "addLabOrder",
      data: {
        patientId: "p3",
        doctorId: "d1",
        testName: "CBC",
        department: "Lab",
        date: future,
        cost: 500,
      },
    }),
  );
  const lab = (await action(doctor, {
    action: "addLabOrder",
    data: {
      patientId: "p1",
      doctorId: "d1",
      testName: "CBC",
      department: "Lab",
      date: future,
      cost: 500,
    },
  })) as { id: string };
  assert.equal(
    (await query('SELECT * FROM invoices WHERE "labOrderId"=$1', [lab.id])).rows
      .length,
    1,
  );
  await assert.rejects(
    action(doctor, { action: "updateLabStatus", id: lab.id, status: "Ready" }),
  );
  await action(doctor, {
    action: "updateLabStatus",
    id: lab.id,
    status: "In Progress",
  });
  await action(doctor, {
    action: "updateLabStatus",
    id: lab.id,
    status: "Ready",
  });
  await assert.rejects(
    action(doctor, {
      action: "updateLabStatus",
      id: lab.id,
      status: "Pending",
    }),
  );
});
test("prescriptions use visit identity and are unique per appointment", async () => {
  const data = {
    appointmentId: "past1",
    diagnosis: "Sample diagnosis",
    medications: ["Sample instruction"],
    notes: "",
  };
  await assert.rejects(action(patient, { action: "addPrescription", data }));
  await assert.rejects(
    action(doctor, {
      action: "addPrescription",
      data: { ...data, appointmentId: "past2" },
    }),
  );
  await action(doctor, { action: "addPrescription", data });
  assert.equal(
    (
      await query<{ status: string }>(
        "SELECT status FROM appointments WHERE id=$1",
        ["past1"],
      )
    ).rows[0].status,
    "Completed",
  );
  await assert.rejects(action(doctor, { action: "addPrescription", data }));
  assert.equal((await loadWorkspace(otherPatient)).prescriptions.length, 0);
});
test("paginated API and audit endpoint enforce sessions and role boundaries", async () => {
  const login = await signIn(patient.email, password, randomUUID());
  const ownCookie = "medflow_session=" + login.token;
  const response = await appointmentsRoute(
    request("/api/appointments?pageSize=1", undefined, ownCookie),
  );
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.equal(data.appointments.length, 1);
  assert.equal(data.appointments[0].patientId, "p1");
  assert(data.count >= 1);
  assert.equal(
    (
      await appointmentsRoute(
        request("/api/appointments?pageSize=999", undefined, cookie),
      )
    ).status,
    400,
  );
  assert.equal(
    (await auditRoute(request("/api/audit", undefined, ownCookie))).status,
    403,
  );
  assert.equal(
    (await auditRoute(request("/api/audit", undefined, cookie))).status,
    200,
  );
});
test("parameterized writes preserve punctuation and cannot change SQL structure", async () => {
  await action(admin, {
    action: "addPatient",
    data: {
      name: "O'Neil; DROP TABLE users; --",
      phone: "03009999999",
      age: 0,
      gender: "Other",
      bloodGroup: "Unknown",
      allergies: "Unknown",
      lastVisit: "2026-01-01",
    },
  });
  assert.equal(await count("users"), 4);
});
test("request size and content-type limits are enforced", async () => {
  await assert.rejects(
    jsonBody(new Request("http://localhost", { method: "POST", body: "{}" })),
    (e: unknown) => e instanceof ApiError && e.status === 415,
  );
  await assert.rejects(
    jsonBody(request("/api/actions", { text: "x".repeat(70000) })),
    (e: unknown) => e instanceof ApiError && e.status === 413,
  );
});
test("rate limits persist in the database", async () => {
  await rateLimit("test-limit", 2);
  await rateLimit("test-limit", 2);
  await assert.rejects(
    rateLimit("test-limit", 2),
    (e: unknown) => e instanceof ApiError && e.status === 429,
  );
});
test("password changes revoke every session and reject the previous password", async () => {
  const response = await passwordRoute(
    request(
      "/api/auth/password",
      { currentPassword: password, newPassword: "New-test-password-2026!" },
      cookie,
    ),
  );
  assert.equal(response.status, 200);
  await assert.rejects(requireUser(request("/", undefined, cookie)));
  await assert.rejects(signIn(admin.email, password, randomUUID()));
  const login = await signIn(
    admin.email,
    "New-test-password-2026!",
    randomUUID(),
  );
  assert.equal(login.user.id, admin.id);
});
