# MedFlow HMS

A hospital workspace for administrators, physicians, and patients, built with Next.js, React, TypeScript, Tailwind CSS, and a PostgreSQL backend.

This upgrade replaces browser-only authentication and localStorage records with server-verified accounts, persistent records, role permissions, transactional workflows, and an audit trail. The interface includes a redesigned sign-in experience, responsive navigation, clinical modules, billing, and staff account management.

## What works

- Password-based sign-in with hashed passwords, HttpOnly cookies, fixed server-assigned roles, password changes, and session revocation.
- Patient/doctor record isolation using profile IDs, including patients with identical names.
- Specialist registration/deactivation, patient registration, clinical history, and prescription issuance.
- Appointment availability checks and database constraints against double booking.
- Transactional appointment/invoice creation, admission/discharge, lab billing, and inventory adjustments.
- Payment reconciliation by administrators; unpaid cancelled visits retain a voided ledger entry.
- Hospital profile settings, account creation, and an administrator audit viewer.
- Validated API requests, bounded request bodies, persistent rate limits, same-origin write checks, and private response caching rules.
- Accessible form labels, keyboard focus handling in dialogs, mobile navigation, and CSV exports with formula/quote handling.
- Migration scripts, optional synthetic demo seed, Docker configuration, and CI checks.

The hospital helper is a deterministic workspace assistant. It does not perform clinical triage or send medical records to an external AI provider.

## Local development

Use **Node.js 24** and **pnpm 11.25.0**.

```bash
git clone https://github.com/azhar-data/medflow-hms.git
cd medflow-hms
npm install --global pnpm@11.25.0
pnpm install --frozen-lockfile
```

Copy `.env.example` to `.env`. The default `DATABASE_URL=pglite://./.data/medflow` starts a persistent embedded PostgreSQL engine, so local development does not require Docker or a cloud account. Its files stay in `.data/` and are excluded from Git. Run migrations while the development server is stopped.

```bash
pnpm db:migrate
```

Create an administrator with a unique password of at least 12 characters:

```powershell
$env:NEW_USER_PASSWORD = '<choose your own password>'
pnpm user:create admin@your-hospital.example 'Hospital Administrator' admin
Remove-Item Env:NEW_USER_PASSWORD
pnpm dev
```

For Bash, prefix the account command with `NEW_USER_PASSWORD='<choose your own password>'`.

Open [localhost:3000](http://localhost:3000). The administrator can register clinical profiles and create linked accounts in **Settings & access**. If port 3000 is occupied, change `APP_ORIGIN` to the exact port/hostname used by the app.

### Optional demo records

Run the demo seed on an **empty non-production database**, before starting the development server:

```powershell
$env:ALLOW_DEMO_SEED = 'true'
$env:DEMO_PASSWORD = '<choose a local demo password of at least 12 characters>'
pnpm db:seed
Remove-Item Env:DEMO_PASSWORD
Remove-Item Env:ALLOW_DEMO_SEED
```

The three demo emails are `admin@medflow.local`, `doctor@medflow.local`, and `patient@medflow.local`. Their passwords are the value you supplied. No password is pre-filled, hardcoded, or committed. The seed contains synthetic records, refuses to overwrite an existing installation, and is disabled in production.

### PostgreSQL development

You can use regular PostgreSQL locally too. Set `POSTGRES_PASSWORD`, run `docker compose up -d db`, and configure the connection on port 5434. See [operations](docs/OPERATIONS.md) for details.

## Validation

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

The integration suite covers authentication, permissions, patient isolation, booking conflicts, transactional billing, stock limits, admissions, lab transitions, prescriptions, request limits, and password/session changes. Set `TEST_DATABASE_URL` to an empty dedicated PostgreSQL database to run the same suite against the network driver. Tests must never target an operational database.

## Production

Production requires external PostgreSQL and HTTPS. Set `DATABASE_URL`, `APP_ORIGIN`, and verified database TLS configuration. Run migrations, create the initial administrator, then build and start the application. The included Dockerfile runs the application as an unprivileged user.

[Deployment, account recovery, and operational behavior](docs/OPERATIONS.md) · [API and role permissions](docs/API.md)

This repository has no public deployment configuration tied to your hosting account. Payment gateways, automatic refunds, email delivery, self-service password recovery, file attachments, prescription amendments, multi-hospital tenancy, and real-time cross-browser updates are not implemented. The workspace loads a scoped snapshot; high-volume deployments need per-module server pagination and load validation. Confirm clinical workflows, backup/restore procedures, and applicable data-handling requirements before operational use.

## Structure

```text
src/app/api/         Auth, workspace, hospital commands, users, audit, health
src/server/          PostgreSQL connection pool, sessions, validation, transactions
src/components/      Hospital modules and shared interface components
src/lib/             Types, access rules, API client, CSV helpers, demo fixtures
db/migrations/       Versioned transactional SQL migrations
scripts/             Migrations, synthetic seed, account creation/password reset
tests/               Backend integration tests
docs/                API and operating guide
.github/workflows/   Type checking, lint, database tests, production build
```

[MIT License](LICENSE)
