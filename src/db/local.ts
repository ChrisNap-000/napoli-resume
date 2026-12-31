import { PGlite, types } from "@electric-sql/pglite";
import { migrate, seed } from "./migrate";

/**
 * Real Postgres, in memory, built from the same migrations and seed file. Used for
 * tests, CI and local work when DATABASE_URL is not set.
 */
export async function createLocalDatabase() {
  const db = await PGlite.create({
    parsers: { [types.DATE]: (v: string) => v, [types.NUMERIC]: Number, [types.INT8]: Number },
  });
  await migrate(db);
  await seed(db);
  return db;
}
