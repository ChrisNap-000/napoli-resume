import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

// The two things both drivers (pg and PGlite) can do.
export type SqlRunner = {
  exec(sql: string): Promise<unknown>;
  query(sql: string, params?: unknown[]): Promise<{ rows: Record<string, unknown>[] }>;
};

async function inTransaction(db: SqlRunner, work: () => Promise<void>) {
  await db.exec("BEGIN");
  try {
    await work();
    await db.exec("COMMIT");
  } catch (error) {
    await db.exec("ROLLBACK");
    throw error;
  }
}

/** Applies each new numbered file in sql/ once, in name order. Returns the names applied. */
export async function migrate(db: SqlRunner, root = process.cwd()): Promise<string[]> {
  await db.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
    name text PRIMARY KEY,
    applied_at timestamptz NOT NULL DEFAULT now()
  )`);
  const done = new Set((await db.query("SELECT name FROM schema_migrations")).rows.map((r) => r.name));
  const dir = path.join(root, "sql");
  const pending = (await readdir(dir)).filter((f) => /^\d+_.*\.sql$/.test(f) && !done.has(f)).sort();
  for (const name of pending) {
    const sql = await readFile(path.join(dir, name), "utf8");
    await inTransaction(db, async () => {
      await db.exec(sql);
      await db.query("INSERT INTO schema_migrations (name) VALUES ($1)", [name]);
    });
  }
  return pending;
}

/** Replaces all resume content with seed/seed.sql. Safe to run again. */
export async function seed(db: SqlRunner, root = process.cwd()) {
  const sql = await readFile(path.join(root, "seed", "seed.sql"), "utf8");
  await inTransaction(db, async () => {
    await db.exec(sql);
  });
}
