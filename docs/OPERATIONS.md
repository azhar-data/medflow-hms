# Running MedFlow

MedFlow is a single-hospital application. Production uses PostgreSQL; the embedded PostgreSQL engine is only for local development and isolated tests.

## Configuration

| Variable                           | Purpose                                                                            |
| ---------------------------------- | ---------------------------------------------------------------------------------- |
| `DATABASE_URL`                     | PostgreSQL connection string. Development also accepts `pglite://./.data/medflow`. |
| `APP_ORIGIN`                       | Exact browser origin, including protocol and port; required in production.         |
| `DATABASE_SSL`                     | Set `true` for TLS with certificate verification.                                  |
| `DATABASE_CA`                      | Optional CA certificate; literal `\n` sequences are converted to newlines.         |
| `COOKIE_SECURE`                    | Optional development override; cookies are always Secure in production.            |
| `NEW_USER_PASSWORD`                | Temporary environment variable for account creation/password reset CLI.            |
| `ALLOW_DEMO_SEED`, `DEMO_PASSWORD` | Explicit opt-in for synthetic local demo data. Never used in production.           |
| `TEST_DATABASE_URL`                | Dedicated empty PostgreSQL database for integration tests.                         |

Use your provider's TLS instructions and keep certificate verification enabled. Keep database credentials in your hosting provider's secret store. Production rejects embedded database URLs. Avoid connection strings with parameters that override TLS validation.

## Production installation

1. Install Node.js 24 and pnpm 11.25.0. Run `pnpm install --frozen-lockfile`.
2. Provision a PostgreSQL database and set `DATABASE_URL`, `APP_ORIGIN`, and TLS configuration.
3. Run `pnpm db:migrate` as a deployment step. Migration files run in transactions and are serialized with a database lock. Use a schema-owner account for migrations and a separate application role with only the required DML permissions for runtime.
4. Create the first administrator using the command below. Set the password through a temporary environment variable, not a command-line argument. Remove the variable afterward.
5. Run `pnpm build` and `pnpm start` behind your HTTPS reverse proxy or hosting platform.
6. Sign in, configure the hospital profile, add doctors and patients, then create their linked accounts under **Settings & access**.

PowerShell:

```powershell
$env:NEW_USER_PASSWORD = '<your unique password, at least 12 characters>'
pnpm user:create admin@your-hospital.example 'Hospital Administrator' admin
Remove-Item Env:NEW_USER_PASSWORD
```

Bash:

```bash
NEW_USER_PASSWORD='<your unique password, at least 12 characters>' pnpm user:create admin@your-hospital.example 'Hospital Administrator' admin
```

The first-admin CLI can also create `doctor` or `patient` accounts when given their profile ID as the final argument. The normal account creation screen enforces the same profile relationship. There is no public self-registration or client-side role switching.

## Docker

`Dockerfile` builds the application as an unprivileged runtime user. For a local standalone PostgreSQL service, set `POSTGRES_PASSWORD`, run `docker compose up -d db`, and use `postgresql://medflow:<password>@localhost:5434/medflow` in your development `.env`. The Compose port binds only to loopback.

For application images:

```bash
docker build -t medflow-hms .
docker run --rm --env-file production.env medflow-hms pnpm db:migrate
docker run --env-file production.env -p 127.0.0.1:3000:3000 medflow-hms
```

Use a PostgreSQL address reachable from the container. Do not use `localhost` for a database running on a different host/container. Serve the application through HTTPS; production cookies will not work over plain HTTP.

## Account recovery

For a forgotten password, an authorized server operator can set `NEW_USER_PASSWORD` and run:

```bash
pnpm user:password user@your-hospital.example
```

This changes the password, revokes all of that user's sessions, and records the reset in the audit log. Signed-in users can change their own password from the account menu. There is no email delivery or self-service reset integration.

## Operational behavior

- Sessions have an absolute eight-hour lifetime. Only a token hash is stored in PostgreSQL; the browser cookie is HttpOnly, SameSite=Lax, and Secure in production.
- API writes require a matching Origin and JSON content type. JSON bodies are limited to 64 KiB. Rate limits live in PostgreSQL and apply across application workers.
- Changes and their audit events are committed in the same transaction. Audit events contain action names and record IDs, without clinical notes or passwords.
- API errors include a request ID. Server error logs include the request ID and error code, without the submitted medical payload.
- Booking checks the physician's configured days and exact slots, uses server-side consultation prices, and prevents double booking with unique indexes. Dates currently use `Asia/Karachi` and prices are PKR, matching the original hospital setup.
- Selecting Card/Online records the intended method. It never charges a card or confirms settlement. Only administrators can mark payments as received. Cancelling an unpaid visit voids its invoice; a paid invoice remains in the ledger for manual refund reconciliation. Automatic refunds are not implemented.
- Prescription issuance and visit completion are atomic. One prescription is allowed per appointment. Correcting issued prescriptions needs an explicit amendment workflow before clinical rollout.
- Ward admission charges the first day. Discharge adds remaining elapsed calendar days, with a minimum one-day charge. Confirm this policy against the hospital's billing rules before use.
- Doctor deactivation preserves historical records and rejects deactivation while scheduled appointments or occupied beds remain assigned.
- The hospital helper is deterministic. It reads authorized server data, does not perform clinical triage, and sends no records to external AI services.

## Backups and maintenance

Use your PostgreSQL provider's encrypted backups and recovery tooling. Test a restore into a separate database before launch. Record retention, restore objectives, staff onboarding/offboarding, and access reviews must match your hospital's operating requirements. Periodically remove expired `sessions` and `rate_limits` rows; session expiration is also cleaned during successful sign-in.

`GET /api/health` is a readiness check: 200 when migration metadata is readable, 503 when the database is unavailable. Monitor this endpoint and server errors.

The workspace currently loads a role-scoped snapshot; it does not push live updates between browsers. `/api/appointments` supports server pagination. Before a large deployment, add per-module server pagination/search to the workspace UI and measure it with the expected record volumes and concurrent users.

## Verification

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

The default tests use a fresh, in-memory PostgreSQL engine. To test the network PostgreSQL driver, set `TEST_DATABASE_URL` to a dedicated empty test database and run `pnpm test` again. Tests insert synthetic records and refuse to run against a database containing user accounts. Do not point this variable at an operational database.

CI runs the checks on pull requests, including tests against PostgreSQL 17. Local verification also exercised PostgreSQL 15. Container-image build and a hosted deployment are separate checks; passing application tests does not establish clinical, regulatory, load, or operational readiness.
