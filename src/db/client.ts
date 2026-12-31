import "server-only";
import { Pool, types } from "pg";
import type { NamedQuery } from "./queries";

type Run = (sql: string, params: unknown[]) => Promise<{ rows: unknown[] }>;

// Dates stay as 'YYYY-MM-DD' (no time zone shifts) and numbers become numbers.
const { DATE, NUMERIC, INT8 } = types.builtins;
const parsers = new Map<number, (value: string) => unknown>([
  [DATE, (v) => v],
  [NUMERIC, Number],
  [INT8, Number],
]);

async function connect(): Promise<Run> {
  const connectionString = process.env.DATABASE_URL;
  if (connectionString) {
    const pool = new Pool({
      connectionString,
      max: 3,
      idleTimeoutMillis: 5_000,
      connectionTimeoutMillis: 10_000,
      types: {
        getTypeParser: ((oid: number, format?: "text" | "binary") =>
          parsers.get(oid) ?? types.getTypeParser(oid, format as "text")) as typeof types.getTypeParser,
      },
    });
    // Without a listener, a dropped idle connection would crash the process.
    pool.on("error", (error) => console.error("Idle database connection failed:", error.message));
    return (sql, params) => pool.query(sql, params);
  }
  if (process.env.VERCEL) throw new Error("DATABASE_URL is not set for this Vercel environment.");

  const { createLocalDatabase } = await import("./local");
  const db = await createLocalDatabase();
  await db.exec("SET ROLE resume_reader"); // same limits as production
  return (sql, params) => db.query(sql, params);
}

// Kept on globalThis so hot reload in development reuses one connection.
const store = globalThis as typeof globalThis & { resumeDb?: Promise<Run> };

export async function run<Row>(query: NamedQuery<Row>, params: unknown[] = []): Promise<Row[]> {
  store.resumeDb ??= connect().catch((error) => {
    store.resumeDb = undefined;
    throw error;
  });
  const execute = await store.resumeDb;
  return (await execute(query.sql, params)).rows as Row[];
}
