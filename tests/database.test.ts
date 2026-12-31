import { readFile } from "node:fs/promises";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { PGlite } from "@electric-sql/pglite";
import { createLocalDatabase } from "@/db/local";
import { migrate, seed } from "@/db/migrate";
import * as queries from "@/db/queries";
import { skillExperienceSource } from "@/db/view-source";

let db: PGlite;
beforeAll(async () => { db = await createLocalDatabase(); }); // migrates and seeds an empty database
afterAll(() => db.close());

/** Runs work, then undoes it. */
async function scratch(work: () => Promise<void>) {
  await db.exec("BEGIN");
  try { await work(); } finally { await db.exec("ROLLBACK; RESET ROLE"); }
}

describe("migrations and seed", () => {
  it("can both run again without changing anything", async () => {
    const count = async () => (await db.query("SELECT count(*) AS n FROM achievements")).rows;
    const before = await count();
    expect(await migrate(db)).toEqual([]);
    await seed(db);
    expect(await count()).toEqual(before);
  });
  it("has a schema file that can be run again directly, keeping the rows", async () => {
    const state = async () => (await db.query(`SELECT
      (SELECT count(*) FROM role_skills) AS rows,
      (SELECT count(*) FROM pg_class WHERE relnamespace = 'public'::regnamespace) AS objects,
      (SELECT count(*) FROM pg_constraint WHERE connamespace = 'public'::regnamespace) AS constraints`)).rows;
    const before = await state();
    await db.exec(await readFile("sql/0001_schema.sql", "utf8"));
    expect(await state()).toEqual(before);
  });
});

it("shows the skill_experience view exactly as the schema file has it", async () => {
  expect((await readFile("sql/0001_schema.sql", "utf8")).replaceAll("\r\n", "\n")).toContain(skillExperienceSource);
});

it("needs each highlight to come from exactly one job or project", async () => {
  for (const [role, project] of [["NULL", "NULL"], ["(SELECT min(id) FROM roles)", "(SELECT min(id) FROM projects)"]]) {
    await scratch(async () => {
      await expect(db.query(`INSERT INTO highlights (role_id, project_id, value, label) VALUES (${role}, ${project}, '1', 'T')`)).rejects.toThrow(/check constraint/);
    });
  }
});

it("marks a certification as expired only once its date has passed", async () => {
  await scratch(async () => {
    await db.exec(`INSERT INTO certifications (name, issuer, issued_on, expires_on) VALUES
      ('past', 'T', '2020-01-01', '2021-01-01'), ('future', 'T', '2020-01-01', current_date + 1), ('none', 'T', '2020-01-01', NULL)`);
    const { rows } = await db.query<queries.Certification>(queries.certifications.sql);
    expect(rows.filter((r) => r.issuer === "T" && r.expired).map((r) => r.name)).toEqual(["past"]);
  });
});

it("needs a start date for a job but not for a degree", async () => {
  const add = (kind: string) => db.query(
    "INSERT INTO roles (organization_id, kind, title, end_date) SELECT min(id), $1, 'T', '2020-01-01' FROM organizations", [kind]);
  await scratch(async () => {
    await add("degree");
    await expect(add("job")).rejects.toThrow(/check constraint/);
  });
});

describe("skill_experience", () => {
  const years = async (periods: [string, string | null][]) => {
    let result = NaN;
    await scratch(async () => {
      await db.exec(`INSERT INTO organizations (name) VALUES ('T');
                     INSERT INTO skills (name, category) VALUES ('T', 'T')`);
      for (const [i, [start, end]] of periods.entries()) {
        await db.query(`WITH r AS (
            INSERT INTO roles (organization_id, kind, title, start_date, end_date)
            SELECT id, 'job', $1, $2::date, $3::date FROM organizations WHERE name = 'T' RETURNING id)
          INSERT INTO role_skills SELECT r.id, s.id FROM r, skills s WHERE s.name = 'T'`, [`T${i}`, start, end]);
      }
      const { rows } = await db.query<{ years: number }>("SELECT years FROM skill_experience WHERE name = 'T'");
      result = rows[0].years;
    });
    return result;
  };

  it("counts overlapping jobs once", async () => {
    expect(await years([["2018-01-01", "2020-01-01"], ["2019-01-01", "2021-01-01"]])).toBe(3);
  });
  it("leaves out gaps between jobs", async () => {
    expect(await years([["2010-01-01", "2011-01-01"], ["2015-01-01", "2016-01-01"]])).toBe(2);
  });
  it("counts a job only from the date the skill was first used in it", async () => {
    const yearsSince = async (usedSince: string) => {
      let rows: unknown[] = [];
      await scratch(async () => {
        await db.exec(`INSERT INTO organizations (name) VALUES ('T');
          INSERT INTO skills (name, category) VALUES ('T', 'T');
          INSERT INTO roles (organization_id, kind, title, start_date, end_date)
            SELECT id, 'job', 'T', '2016-01-01', '2020-01-01' FROM organizations WHERE name = 'T'`);
        await db.query(`INSERT INTO role_skills (role_id, skill_id, used_since)
          SELECT r.id, s.id, $1::date FROM roles r, skills s WHERE r.title = 'T' AND s.name = 'T'`, [usedSince]);
        rows = (await db.query("SELECT years FROM skill_experience WHERE name = 'T'")).rows;
      });
      return rows;
    };
    expect(await yearsSince("2018-01-01")).toEqual([{ years: 2 }]);
    expect(await yearsSince("2010-01-01")).toEqual([{ years: 4 }]); // never before the job
    expect(await yearsSince("2021-01-01")).toEqual([{ years: 0 }]); // or after it
  });
  it("stops counting when a skill was dropped during a job", async () => {
    await scratch(async () => {
      await db.exec(`INSERT INTO organizations (name) VALUES ('T');
        INSERT INTO skills (name, category) VALUES ('T', 'T');
        INSERT INTO roles (organization_id, kind, title, start_date)
          SELECT id, 'job', 'T', '2016-01-01' FROM organizations WHERE name = 'T';
        INSERT INTO role_skills (role_id, skill_id, used_until)
          SELECT r.id, s.id, '2018-01-01' FROM roles r, skills s WHERE r.title = 'T' AND s.name = 'T'`);
      expect((await db.query("SELECT years FROM skill_experience WHERE name = 'T'")).rows).toEqual([{ years: 2 }]);
    });
  });
  it("gives 0, not NULL, for a skill with no job", async () => {
    expect(await years([])).toBe(0);
  });
});

describe("the app's role", () => {
  it.each(Object.entries(queries))("can run %s", async (name, query) => {
    await scratch(async () => {
      await db.exec("SET ROLE resume_reader");
      const { rows } = await db.query(query.sql, name === "search" ? ["tableau or data"] : []);
      expect(Array.isArray(rows)).toBe(true);
    });
  });

  const tables = ["profile", "contact_links", "organizations", "roles", "achievements", "highlights", "projects", "skills", "role_skills", "project_skills", "certifications"];
  // Transactions here are read-write, so this tests the grants, not just the read-only default.
  it.each(tables.flatMap((t) => [`INSERT INTO ${t} DEFAULT VALUES`, `DELETE FROM ${t}`, `TRUNCATE ${t} CASCADE`]))(
    "is refused: %s", async (sql) => {
      await scratch(async () => {
        await db.exec("SET ROLE resume_reader");
        await expect(db.query(sql)).rejects.toThrow(/permission denied/);
      });
    });
  it("is refused: UPDATE", async () => {
    await scratch(async () => {
      await db.exec("SET ROLE resume_reader");
      await expect(db.query("UPDATE roles SET title = 'x'")).rejects.toThrow(/permission denied/);
    });
  });
});

describe("search", () => {
  const find = (q: string) => db.query<queries.SearchResult>(queries.search.sql, [q]);
  it.each([["snowflake", "Skill"], ["finance", "Project"], ["adjunct", "Job"], ["bachelor", "Degree"], ["gateways", "Achievement"], ["anthropic", "Certification"]])(
    "finds %s as a %s", async (text, kind) => {
      expect((await find(text)).rows.map((r) => r.kind)).toContain(kind);
    });
  it("matches word forms and treats SQL as plain text", async () => {
    await scratch(async () => {
      await db.exec(`INSERT INTO achievements (role_id, body) SELECT min(id), 'Zebras were counted' FROM roles`);
      expect((await find("zebra counting")).rows).toHaveLength(1);
      expect((await find("'; DROP TABLE roles; --")).rows).toHaveLength(0);
    });
  });
});
