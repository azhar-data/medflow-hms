CREATE TABLE doctors (
  id text PRIMARY KEY, name text NOT NULL, specialty text NOT NULL,
  department text NOT NULL, qualification text NOT NULL,
  "experienceYears" integer NOT NULL CHECK ("experienceYears" >= 0),
  fee numeric(12,2) NOT NULL CHECK (fee >= 0), rating numeric(2,1) NOT NULL DEFAULT 0,
  "patientsCount" integer NOT NULL DEFAULT 0, "availableDays" text[] NOT NULL,
  slots text[] NOT NULL, "avatarColor" text NOT NULL DEFAULT 'bg-teal-700',
  active boolean NOT NULL DEFAULT true
);
CREATE TABLE patients (
  id text PRIMARY KEY, name text NOT NULL, phone text NOT NULL,
  age integer NOT NULL CHECK (age BETWEEN 0 AND 130), gender text NOT NULL CHECK (gender IN ('Male','Female','Other')),
  "bloodGroup" text NOT NULL DEFAULT 'Unknown', allergies text NOT NULL DEFAULT 'Unknown',
  "lastVisit" text NOT NULL, "patientType" text NOT NULL CHECK ("patientType" IN ('Outpatient','Inpatient'))
);
CREATE INDEX patients_name_idx ON patients (lower(name));
CREATE TABLE users (
  id text PRIMARY KEY, email text UNIQUE NOT NULL CHECK (email = lower(email)), name text NOT NULL,
  "passwordHash" text NOT NULL, role text NOT NULL CHECK (role IN ('admin','doctor','patient')),
  "doctorId" text UNIQUE REFERENCES doctors(id), "patientId" text UNIQUE REFERENCES patients(id),
  active boolean NOT NULL DEFAULT true, "createdAt" timestamptz NOT NULL DEFAULT now(),
  CHECK ((role = 'admin' AND "doctorId" IS NULL AND "patientId" IS NULL)
    OR (role = 'doctor' AND "doctorId" IS NOT NULL AND "patientId" IS NULL)
    OR (role = 'patient' AND "patientId" IS NOT NULL AND "doctorId" IS NULL))
);
CREATE TABLE sessions (
  "tokenHash" text PRIMARY KEY, "userId" text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  "expiresAt" timestamptz NOT NULL, "createdAt" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX sessions_expiry_idx ON sessions ("expiresAt");
CREATE TABLE appointments (
  id text PRIMARY KEY, "patientId" text NOT NULL REFERENCES patients(id),
  "doctorId" text NOT NULL REFERENCES doctors(id), "patientName" text NOT NULL,
  "patientPhone" text NOT NULL, "doctorName" text NOT NULL, specialty text NOT NULL,
  date text NOT NULL, "timeSlot" text NOT NULL, reason text NOT NULL,
  status text NOT NULL CHECK (status IN ('Scheduled','Completed','Cancelled')),
  fee numeric(12,2) NOT NULL CHECK (fee >= 0)
);
CREATE UNIQUE INDEX appointments_slot_unique ON appointments ("doctorId", date, "timeSlot") WHERE status <> 'Cancelled';
CREATE UNIQUE INDEX patient_slot_unique ON appointments ("patientId", date, "timeSlot") WHERE status <> 'Cancelled';
CREATE INDEX appointments_patient_idx ON appointments ("patientId", date DESC);
CREATE INDEX appointments_doctor_idx ON appointments ("doctorId", date DESC);
CREATE TABLE prescriptions (
  id text PRIMARY KEY, "appointmentId" text NOT NULL UNIQUE REFERENCES appointments(id),
  "patientId" text NOT NULL REFERENCES patients(id), "doctorId" text NOT NULL REFERENCES doctors(id),
  "patientName" text NOT NULL, "doctorName" text NOT NULL, date text NOT NULL,
  diagnosis text NOT NULL, medications text[] NOT NULL, notes text NOT NULL
);
CREATE TABLE beds (
  id text PRIMARY KEY, "bedNumber" text NOT NULL UNIQUE, "wardName" text NOT NULL,
  department text NOT NULL, status text NOT NULL CHECK (status IN ('Available','Occupied','Maintenance')),
  "patientId" text UNIQUE REFERENCES patients(id), "doctorId" text REFERENCES doctors(id),
  "patientName" text, "assignedDoctor" text, "admittedDate" text,
  "dailyRate" numeric(12,2) NOT NULL CHECK ("dailyRate" >= 0),
  CHECK ((status = 'Occupied' AND "patientId" IS NOT NULL AND "doctorId" IS NOT NULL AND "admittedDate" IS NOT NULL)
    OR (status <> 'Occupied' AND "patientId" IS NULL AND "doctorId" IS NULL AND "admittedDate" IS NULL))
);
CREATE TABLE medicines (
  id text PRIMARY KEY, name text NOT NULL, category text NOT NULL,
  stock integer NOT NULL CHECK (stock >= 0), "reorderLevel" integer NOT NULL CHECK ("reorderLevel" >= 0),
  "unitPrice" numeric(12,2) NOT NULL CHECK ("unitPrice" >= 0)
);
CREATE TABLE lab_orders (
  id text PRIMARY KEY, "patientId" text NOT NULL REFERENCES patients(id),
  "doctorId" text NOT NULL REFERENCES doctors(id), "patientName" text NOT NULL,
  "doctorName" text NOT NULL, "testName" text NOT NULL, department text NOT NULL,
  date text NOT NULL, cost numeric(12,2) NOT NULL CHECK (cost >= 0),
  status text NOT NULL CHECK (status IN ('Pending','In Progress','Ready'))
);
CREATE INDEX lab_orders_patient_idx ON lab_orders ("patientId");
CREATE TABLE invoices (
  id text PRIMARY KEY, "appointmentId" text UNIQUE REFERENCES appointments(id),
  "labOrderId" text UNIQUE REFERENCES lab_orders(id), "bedId" text REFERENCES beds(id),
  "patientId" text NOT NULL REFERENCES patients(id), "patientName" text NOT NULL, "doctorName" text NOT NULL,
  category text NOT NULL CHECK (category IN ('Consultation','Ward & ICU','Lab & Pharmacy')),
  date text NOT NULL, amount numeric(12,2) NOT NULL CHECK (amount >= 0),
  status text NOT NULL CHECK (status IN ('Paid','Pending')), "paidAt" timestamptz,
  "paymentMethod" text NOT NULL CHECK ("paymentMethod" IN ('Cash','Card','Online')),
  CHECK (num_nonnulls("appointmentId", "labOrderId", "bedId") = 1)
);
CREATE INDEX invoices_patient_idx ON invoices ("patientId", date DESC);
CREATE TABLE settings (id integer PRIMARY KEY CHECK (id = 1), data jsonb NOT NULL);
CREATE TABLE audit_events (
  id text PRIMARY KEY, "actorId" text REFERENCES users(id), action text NOT NULL,
  "entityId" text, "requestId" text, "createdAt" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX audit_events_date_idx ON audit_events ("createdAt" DESC);
CREATE TABLE rate_limits (key text PRIMARY KEY, count integer NOT NULL, "resetAt" timestamptz NOT NULL);
