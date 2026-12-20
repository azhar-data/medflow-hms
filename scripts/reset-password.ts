import { query, transaction, closeDatabase } from "../src/server/db";
import { hashPassword, audit } from "../src/server/auth";
import { z } from "zod";
async function main() {
  const email = z.string().email().parse(process.argv[2]).toLowerCase();
  const password = z
    .string()
    .min(12)
    .max(128)
    .parse(process.env.NEW_USER_PASSWORD);
  const user = (
    await query<{ id: string }>("SELECT id FROM users WHERE email=$1", [email])
  ).rows[0];
  if (!user) throw new Error("Account not found.");
  await transaction(async (tx) => {
    await tx.query('UPDATE users SET "passwordHash"=$2 WHERE id=$1', [
      user.id,
      await hashPassword(password),
    ]);
    await tx.query('DELETE FROM sessions WHERE "userId"=$1', [user.id]);
    await audit(tx, null, "auth.password_reset", user.id);
  });
  console.log("Password reset. All sessions revoked.");
}
main()
  .catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  })
  .finally(closeDatabase);
