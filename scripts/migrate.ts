import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { query, transaction, closeDatabase } from "../src/server/db";
export async function migrate() {
  await query(
    'CREATE TABLE IF NOT EXISTS schema_migrations (version text PRIMARY KEY, "appliedAt" timestamptz NOT NULL DEFAULT now())',
  );
  const directory = path.resolve("db/migrations");
  for (const file of (await readdir(directory))
    .filter((f) => f.endsWith(".sql"))
    .sort()) {
    await transaction(async (tx) => {
      await tx.query("LOCK TABLE schema_migrations IN EXCLUSIVE MODE");
      if (
        (
          await tx.query(
            "SELECT version FROM schema_migrations WHERE version=$1",
            [file],
          )
        ).rows.length
      )
        return;
      const sql = await readFile(path.join(directory, file), "utf8");
      for (const statement of sql
        .split(";")
        .map((s) => s.trim())
        .filter(Boolean))
        await tx.query(statement);
      await tx.query("INSERT INTO schema_migrations (version) VALUES ($1)", [
        file,
      ]);
      console.log("Applied " + file);
    });
  }
}
if (process.argv[1]?.endsWith("migrate.ts"))
  migrate()
    .then(() => console.log("Database is up to date."))
    .catch((err) => {
      console.error(err.message);
      process.exitCode = 1;
    })
    .finally(closeDatabase);
