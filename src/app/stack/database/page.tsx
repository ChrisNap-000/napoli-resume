import type { Metadata } from "next";
import { Card } from "@/components/card";
import { SchemaDiagram } from "@/components/schema-diagram";
import { ShowSql, SqlCode, SqlPanel } from "@/components/show-sql";
import { LayerFiles, LayerTools, Notes } from "@/components/stack-parts";
import { run } from "@/db/client";
import { schemaColumns, searchPlan, skillExperienceView } from "@/db/queries";
import { skillExperienceSource } from "@/db/view-source";
import { layers } from "@/lib/stack";

export const metadata: Metadata = { title: "Database layer" };
export const revalidate = 86400;

const layer = layers.find((l) => l.slug === "database")!;

const notes = [
  { title: "Overlapping jobs count once",
    body: "Adding up job lengths would count two jobs held at the same time twice. The skill_experience view merges the date ranges into a multirange first, then measures what is left." },
  { title: "Skills link through join tables",
    body: "A skill belongs to many roles and projects, so role_skills and project_skills hold the pairs. Their primary keys rule out duplicates, and a second index covers lookups that start from the skill." },
  { title: "Skills can start or stop mid-job",
    body: "role_skills has optional used_since and used_until dates. When a team moved from SQL Server to Snowflake partway through a job, each skill counts only the months it was used." },
  { title: "Headline results name their source",
    body: "The large numbers on the dashboard are rows in highlights. A check makes each one point to exactly one job or project, so every result shows where it came from." },
  { title: "Jobs and degrees share a table",
    body: "Both have an organization, a title and dates, so one timeline query covers them. The kind sits on the role, not the organization, because Saint Joseph's University is both where I studied and where I teach." },
  { title: "The search column maintains itself",
    body: "search_vector is a generated column. Postgres rebuilds it when the text changes, so no trigger or app code can forget to." },
  { title: "The site can only read",
    body: "The site connects as a role with SELECT on these tables, a read-only default and a five-second limit per query. Migrations run as a different role from my own computer." },
  { title: "Pages are built ahead of time",
    body: "Pages are rebuilt about once a day and served from cache. If the database is down, the last good copy stays up and only search stops working." },
];

export default async function DatabasePage() {
  const [columns, plan, view] = await Promise.all([run(schemaColumns), run(searchPlan), run(skillExperienceView)]);
  const usesIndex = plan.some((row) => row["QUERY PLAN"].includes("achievements_search_idx"));
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Database</h1>
        <p className="mt-1 max-w-[65ch] text-muted">
          How the data behind this resume is modeled, and the trade-offs I made. The SQL is in the{" "}
          <a className="text-accent underline underline-offset-4" href="https://github.com/ChrisNap-000/napoli-resume/tree/main/sql">public repo</a>.
        </p>
      </div>
      <LayerTools layer={layer} />
      <Card title="Schema" intro="Drawn from the live Postgres catalog, so it cannot drift from the real tables. Dots mark the referenced key."
        action={<ShowSql query={schemaColumns} rows={columns} />}>
        <SchemaDiagram columns={columns} />
        <details className="mt-5 border-t border-line pt-4">
          <summary className="cursor-pointer text-sm font-medium text-accent">List every column</summary>
          <div tabIndex={0} role="region" aria-label="All columns" className="mt-3 overflow-x-auto">
            <table className="w-full text-left font-mono text-[13px]">
              <thead><tr>{["Table", "Column", "Type", "Required", "References"].map((h) => <th key={h} scope="col" className="py-1.5 pr-5 font-medium">{h}</th>)}</tr></thead>
              <tbody>
                {columns.map((c) => (
                  <tr key={`${c.table_name}.${c.column_name}`} className="border-t border-line">
                    <td className="py-1.5 pr-5">{c.table_name}</td>
                    <td className="py-1.5 pr-5">{c.column_name}{c.is_primary && " (PK)"}</td>
                    <td className="py-1.5 pr-5">{c.data_type}</td>
                    <td className="py-1.5 pr-5">{c.required ? "yes" : "no"}</td>
                    <td className="py-1.5 pr-5">{c.references_table ?? ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </Card>
      <Card title="Design notes">
        <Notes notes={notes} />
      </Card>
      <Card title="The view behind the skill chart" intro="As written in the schema file. Show the SQL reads back the copy Postgres stores, in its own layout."
        action={<ShowSql query={skillExperienceView} rows={view} />}>
        <SqlCode label="View definition" sql={skillExperienceSource} />
      </Card>
      <Card title="Does the search index help?"
        intro={usesIndex
          ? "Postgres chose the GIN index to search achievements. With so few rows, any time saved is too small to notice."
          : "Not at this size. Postgres reads the whole achievements table because it is so small. The GIN index is there for the design, and I make no speed claim for it."}>
        <SqlPanel query={searchPlan} rows={plan} />
      </Card>
      <LayerFiles layer={layer} />
    </div>
  );
}
