// npm run db:migrate | db:seed | db:reader-password
import { randomBytes } from "node:crypto";
import { Client } from "pg";
import { migrate, seed, type SqlRunner } from "../src/db/migrate";

async function main() {
  const command = process.argv[2];
  const connectionString = process.env.MIGRATION_DATABASE_URL;
  if (!connectionString) throw new Error("Set MIGRATION_DATABASE_URL in .env.local (see .env.example).");

  const client = new Client({ connectionString });
  await client.connect();
  const db: SqlRunner = {
    exec: (sql) => client.query(sql),
    query: (sql, params) => client.query(sql, params),
  };
  try {
    if (command === "migrate") {
      const applied = await migrate(db);
      console.log(applied.length ? `Applied ${applied.join(", ")}` : "Already up to date.");
    } else if (command === "seed") {
      await seed(db);
      console.log("Resume content replaced from seed/seed.sql.");
    } else if (command === "reader-password") {
      // Hex only, so it is safe inside the SQL literal and inside a URL.
      const password = randomBytes(24).toString("hex");
      await client.query(`ALTER ROLE resume_reader LOGIN PASSWORD '${password}'`);
      const url = new URL(connectionString);
      url.username = "resume_reader";
      url.password = password;
      // Neon's pooled host is the direct host with "-pooler" after the endpoint id.
      if (url.hostname.endsWith(".neon.tech")) {
        url.hostname = url.hostname.replace(/^(ep-[^.]+?)(-pooler)?\./, "$1-pooler.");
        url.searchParams.set("sslmode", "verify-full"); // always check who we are talking to
      }
      console.error("New read-only login. The previous password no longer works. DATABASE_URL is:");
      console.log(url.toString());
    } else {
      throw new Error("Use one of: migrate, seed, reader-password");
    }
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
