import { transaction, closeDatabase } from "../src/server/db";
import { createAccount } from "../src/server/bootstrap";
async function main() {
  const [email, name, role = "admin", profileId] = process.argv.slice(2);
  if (!email || !name || !process.env.NEW_USER_PASSWORD)
    throw new Error(
      'Set NEW_USER_PASSWORD, then run: pnpm user:create <email> "<name>" [admin|doctor|patient] [profileId]',
    );
  await transaction((tx) =>
    createAccount(
      tx,
      {
        email,
        name,
        role,
        password: process.env.NEW_USER_PASSWORD,
        ...(role === "doctor"
          ? { doctorId: profileId }
          : role === "patient"
            ? { patientId: profileId }
            : {}),
      },
      null,
    ),
  );
  console.log("Account created.");
}
main()
  .catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  })
  .finally(closeDatabase);
