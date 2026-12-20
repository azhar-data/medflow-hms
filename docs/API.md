# API

All endpoints except `/api/auth/login` and `/api/health` require the `medflow_session` cookie. Responses containing records use `Cache-Control: no-store, private`. State-changing requests require `Content-Type: application/json` and an Origin matching `APP_ORIGIN`.

| Endpoint                               | Method    | Purpose                                                                                                 |
| -------------------------------------- | --------- | ------------------------------------------------------------------------------------------------------- |
| `/api/auth/login`                      | POST      | Verify email/password and issue a session cookie.                                                       |
| `/api/auth/session`                    | GET       | Read the authenticated user, without password hashes.                                                   |
| `/api/auth/logout`                     | POST      | Revoke the current session.                                                                             |
| `/api/auth/password`                   | POST      | Change own password with `{currentPassword,newPassword}`; revoke every session.                         |
| `/api/bootstrap`                       | GET       | Return the role-scoped workspace snapshot.                                                              |
| `/api/appointments?page=1&pageSize=25` | GET       | Paginated authorized appointments; page size is capped at 100.                                          |
| `/api/appointments`                    | POST      | Book a visit using `patientId` (admin only), `doctorId`, `date`, `timeSlot`, `reason`, `paymentMethod`. |
| `/api/actions`                         | POST      | Validated hospital commands, described below.                                                           |
| `/api/users`                           | GET, POST | Administrator-only account list/creation.                                                               |
| `/api/audit`                           | GET       | Administrator-only latest 100 audit events.                                                             |
| `/api/chat`                            | POST      | Deterministic hospital helper; accepts `{message}` and uses authorized server records.                  |
| `/api/health`                          | GET       | Database readiness, without private configuration.                                                      |

## Roles

| Role          | Read scope                                                                                  | Write scope                                                             |
| ------------- | ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Administrator | Hospital records, billing, settings, users, audit trail                                     | Hospital operations and account creation                                |
| Doctor        | Assigned appointments/patients/prescriptions/labs, medicine inventory, specialist directory | Own visits and prescriptions; lab orders for assigned patients          |
| Patient       | Own appointments, prescriptions, invoices, labs and profile; specialist directory           | Book own appointments, cancel own scheduled visits, change own password |

Patients with identical names remain separate because authorization and clinical relationships use profile IDs. Creating an account requires a matching doctor/patient profile; only one account can link to each profile.

## Commands

Send `{ "action": "<command>", ...arguments }` to `/api/actions`.

| Command             | Arguments                                                                                      |
| ------------------- | ---------------------------------------------------------------------------------------------- |
| `addDoctor`         | `data`: name, specialty, department, qualification, experienceYears, fee, availableDays, slots |
| `removeDoctor`      | `id`; deactivates the profile and revokes linked sessions                                      |
| `addPatient`        | `data`: name, phone, age, gender, bloodGroup, allergies, lastVisit                             |
| `bookAppointment`   | `data`: doctorId, patientId (admin), date, timeSlot, reason; `paymentMethod`                   |
| `updateStatus`      | `id`, `status` (`Completed` or `Cancelled`)                                                    |
| `addPrescription`   | `data`: appointmentId, diagnosis, medications (array), notes                                   |
| `markPaid`          | `id` of a pending invoice                                                                      |
| `admitPatient`      | `bedId`, `patientId`, `doctorId`                                                               |
| `dischargePatient`  | `bedId`                                                                                        |
| `toggleMaintenance` | `bedId`; occupied beds cannot enter maintenance                                                |
| `updateStock`       | medicine `id`, integer `delta`; stock cannot become negative                                   |
| `addMedicine`       | `data`: name, category, stock, reorderLevel, unitPrice                                         |
| `addLabOrder`       | `data`: patientId, doctorId, testName, department, date, cost                                  |
| `updateLabStatus`   | `id`, `status`; progresses Pending → In Progress → Ready                                       |
| `saveSettings`      | `data`: clinicName, tagline, phone, email, address, workingHours                               |

Names, fees, patient identity, appointment status, and billing totals are derived from server records where applicable. Submitted display-only fields cannot override those values. Clinical profiles must be registered explicitly; booking does not invent demographics, blood groups, or allergies.

Errors use `{error,requestId}` with HTTP 400 (validation), 401 (session), 403 (permission/origin), 404 (missing record), 409 (state/uniqueness conflict), 413 (body size), 415 (content type), or 429 (rate limit). Unexpected errors return a generic 500 and a request ID for server-side investigation.
