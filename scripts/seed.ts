import { randomUUID } from "node:crypto";
import { z } from "zod";
import {
  query,
  transaction,
  insert,
  closeDatabase,
  type Row,
} from "../src/server/db";
import { createAccount } from "../src/server/bootstrap";
import {
  INITIAL_DOCTORS,
  INITIAL_PATIENTS,
  INITIAL_BEDS,
  INITIAL_MEDICINES,
  INITIAL_SETTINGS,
} from "../src/lib/mock-data";
async function seed() {
  if (
    process.env.NODE_ENV === "production" ||
    process.env.ALLOW_DEMO_SEED !== "true"
  )
    throw new Error(
      "Demo seeding requires ALLOW_DEMO_SEED=true and a non-production environment.",
    );
  const password = z.string().min(12).max(128).parse(process.env.DEMO_PASSWORD);
  if (
    (await query("SELECT id FROM patients LIMIT 1")).rows.length ||
    (await query("SELECT id FROM users LIMIT 1")).rows.length
  )
    throw new Error(
      "Seeding requires an empty database. Existing records will not be overwritten.",
    );
  await transaction(async (tx) => {
    for (const doctor of INITIAL_DOCTORS)
      await insert(tx, "doctors", doctor as unknown as Row);
    const patients = INITIAL_PATIENTS.map((p) => ({
      ...p,
      patientType: "Outpatient",
    }));
    for (const patient of patients)
      await insert(tx, "patients", patient as unknown as Row);
    for (const medicine of INITIAL_MEDICINES)
      await insert(tx, "medicines", medicine as unknown as Row);
    for (const bed of INITIAL_BEDS)
      await insert(tx, "beds", {
        id: bed.id,
        bedNumber: bed.bedNumber,
        wardName: bed.wardName,
        department: bed.department,
        dailyRate: bed.dailyRate,
        status: "Available",
      });
    await tx.query(
      "INSERT INTO settings (id,data) VALUES (1,$1::jsonb) ON CONFLICT (id) DO UPDATE SET data=EXCLUDED.data",
      [JSON.stringify(INITIAL_SETTINGS)],
    );
    let counter = 0;
    for (let offset = -6; offset <= 3; offset++) {
      const dateObj = new Date();
      dateObj.setUTCDate(dateObj.getUTCDate() + offset);
      const date = dateObj.toLocaleDateString("en-CA", {
        timeZone: "Asia/Karachi",
      });
      const day = dateObj.toLocaleDateString("en-US", {
        weekday: "short",
        timeZone: "Asia/Karachi",
      });
      for (const doctor of INITIAL_DOCTORS.slice(0, 4)) {
        if (!doctor.availableDays.includes(day)) continue;
        const patient = patients[counter % patients.length];
        counter++;
        const appointmentId = randomUUID();
        const completed = offset < 0;
        await insert(tx, "appointments", {
          id: appointmentId,
          patientId: patient.id,
          patientName: patient.name,
          patientPhone: patient.phone,
          doctorId: doctor.id,
          doctorName: doctor.name,
          specialty: doctor.specialty,
          date,
          timeSlot: doctor.slots[0],
          reason: "Sample consultation",
          status: completed ? "Completed" : "Scheduled",
          fee: doctor.fee,
        });
        await insert(tx, "invoices", {
          id: "INV-" + randomUUID(),
          appointmentId,
          patientId: patient.id,
          patientName: patient.name,
          doctorName: doctor.name,
          category: "Consultation",
          date,
          amount: doctor.fee,
          status: completed ? "Paid" : "Pending",
          paymentMethod: "Cash",
          ...(completed ? { paidAt: new Date() } : {}),
        });
      }
    }
    for (let i = 0; i < 3; i++) {
      const patient = patients[i],
        doctor = INITIAL_DOCTORS[i];
      const id = randomUUID();
      const date = new Date().toISOString().slice(0, 10);
      await insert(tx, "lab_orders", {
        id,
        patientId: patient.id,
        doctorId: doctor.id,
        patientName: patient.name,
        doctorName: doctor.name,
        testName: ["Complete Blood Count", "Lipid Profile", "Blood Glucose"][i],
        department: "Pathology",
        date,
        cost: 1800,
        status: ["Pending", "In Progress", "Ready"][i],
      });
      await insert(tx, "invoices", {
        id: "INV-" + randomUUID(),
        labOrderId: id,
        patientId: patient.id,
        patientName: patient.name,
        doctorName: doctor.name,
        category: "Lab & Pharmacy",
        date,
        amount: 1800,
        status: "Pending",
        paymentMethod: "Cash",
      });
    }
    await createAccount(
      tx,
      {
        email: "admin@medflow.local",
        name: "Hospital Administrator",
        password,
        role: "admin",
      },
      null,
    );
    await createAccount(
      tx,
      {
        email: "doctor@medflow.local",
        name: INITIAL_DOCTORS[0].name,
        password,
        role: "doctor",
        doctorId: INITIAL_DOCTORS[0].id,
      },
      null,
    );
    await createAccount(
      tx,
      {
        email: "patient@medflow.local",
        name: patients[0].name,
        password,
        role: "patient",
        patientId: patients[0].id,
      },
      null,
    );
  });
  console.log(
    "Demo data created. Accounts: admin@medflow.local, doctor@medflow.local, patient@medflow.local. Password: your DEMO_PASSWORD value.",
  );
}
seed()
  .catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  })
  .finally(closeDatabase);
