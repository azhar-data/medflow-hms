import { Pool } from "pg";
import { mkdir } from "node:fs/promises";
import type { PGlite } from "@electric-sql/pglite";

export type Row = Record<string, unknown>;
export interface Connection {
  query<T = Row>(sql: string, params?: unknown[]): Promise<{ rows: T[] }>;
}
type Database = Connection & {
  transaction<T>(fn: (tx: Connection) => Promise<T>): Promise<T>;
  close(): Promise<void>;
};
const globalDb = globalThis as unknown as { medflowDb?: Promise<Database> };
const numericFields = new Set([
  "fee",
  "rating",
  "amount",
  "dailyRate",
  "unitPrice",
  "cost",
]);
function normalize<T>(rows: T[]): T[] {
  return rows.map(
    (row) =>
      Object.fromEntries(
        Object.entries(row as Row).map(([k, v]) => [
          k,
          v !== null && numericFields.has(k) ? Number(v) : v,
        ]),
      ) as T,
  );
}
function wrap(conn: {
  query: (sql: string, params?: unknown[]) => Promise<{ rows: unknown[] }>;
}): Connection {
  return {
    async query<T>(sql: string, params: unknown[] = []) {
      const result = await conn.query(sql, params);
      return { rows: normalize(result.rows as T[]) };
    },
  };
}
async function connect(): Promise<Database> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is required. See .env.example.");
  if (url.startsWith("pglite://")) {
    if (process.env.NODE_ENV === "production")
      throw new Error("Production requires an external PostgreSQL database.");
    const { PGlite } = await import("@electric-sql/pglite");
    const dataDir = url.slice("pglite://".length) || undefined;
    if (dataDir) await mkdir(dataDir, { recursive: true });
    const db: PGlite = new PGlite(dataDir);
    await db.waitReady;
    return {
      ...wrap(db),
      transaction: (fn) => db.transaction((tx) => fn(wrap(tx))),
      close: () => db.close(),
    };
  }
  const pool = new Pool({
    connectionString: url,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
    statement_timeout: 15000,
    ssl:
      process.env.DATABASE_SSL === "true"
        ? {
            rejectUnauthorized: true,
            ca: process.env.DATABASE_CA?.replace(/\\n/g, "\n"),
          }
        : undefined,
  });
  pool.on("error", (err) =>
    console.error(
      JSON.stringify({
        event: "database_pool_error",
        code: (err as NodeJS.ErrnoException).code,
      }),
    ),
  );
  return {
    ...wrap(pool),
    async transaction(fn) {
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const value = await fn(wrap(client));
        await client.query("COMMIT");
        return value;
      } catch (err) {
        await client.query("ROLLBACK");
        throw err;
      } finally {
        client.release();
      }
    },
    close: () => pool.end(),
  };
}
export function database(): Promise<Database> {
  return (globalDb.medflowDb ??= connect());
}
export async function query<T = Row>(sql: string, params?: unknown[]) {
  return (await database()).query<T>(sql, params);
}
export async function transaction<T>(fn: (tx: Connection) => Promise<T>) {
  return (await database()).transaction(fn);
}
export async function closeDatabase() {
  if (globalDb.medflowDb) {
    await (await globalDb.medflowDb).close();
    delete globalDb.medflowDb;
  }
}

// Tables and column names are internal constants; all values are bound parameters.
const tables = new Set([
  "doctors",
  "patients",
  "users",
  "sessions",
  "appointments",
  "prescriptions",
  "invoices",
  "beds",
  "medicines",
  "lab_orders",
  "settings",
  "audit_events",
]);
export async function insert<T = Row>(
  tx: Connection,
  table: string,
  values: Row,
): Promise<T> {
  if (!tables.has(table)) throw new Error("Unknown table");
  const entries = Object.entries(values).filter(
    ([, value]) => value !== undefined,
  );
  if (entries.some(([key]) => !/^[a-zA-Z]+$/.test(key)))
    throw new Error("Invalid column");
  const sql = `INSERT INTO ${table} (${entries.map(([key]) => `"${key}"`).join(",")}) VALUES (${entries.map((_, i) => `$${i + 1}`).join(",")}) RETURNING *`;
  return (
    await tx.query<T>(
      sql,
      entries.map(([, value]) => value),
    )
  ).rows[0];
}
