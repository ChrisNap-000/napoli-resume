# Interactive resume

My resume as a small Postgres database, with a site that shows the SQL behind each chart.

- **Dashboard** (`/`): headline results, years per skill, a career timeline, projects and search
- **Resume** (`/resume`): the full resume as a page
- **PDF** (`/Napoli_Resume_2026.pdf`): the original file, served from `public/`
- **Stack** (`/stack`): how a request flows, then a page for each layer: interface, application,
  database, hosting, testing and AI. The database page has the schema diagram and a real query plan

Built with Next.js, TypeScript and plain SQL. Hosted on Vercel and Neon.

## Run it

Needs Node 22.9 or later. No database setup: without `DATABASE_URL`, the app builds an
in-memory Postgres (PGlite) from the same schema and seed files.

```sh
npm install
npm run dev
```

## Change the resume

| What | Where |
|---|---|
| All resume content | `seed/seed.sql`, then `npm run db:seed` |
| Project screenshots | `src/images/projects/`, matched by name in `src/lib/project-images.ts` |
| The PDF | replace `public/Napoli_Resume_2026.pdf`; it does not update from the database |
| Tables and views | a new numbered file in `sql/`, then `npm run db:migrate` |

The live site picks up database changes within about a day, or right away if you redeploy.

The schema is described in [docs/SCHEMA.md](docs/SCHEMA.md).

## Go live

1. Create a Neon project in a region near your Vercel functions (Vercel's default is
   Washington, D.C., `iad1`; the match is Neon's AWS US East 1).
2. Copy `.env.example` to `.env.local`. Set `MIGRATION_DATABASE_URL` to Neon's **direct**
   connection string for the owner role.
3. Run `npm run db:migrate`, `npm run db:seed`, then `npm run db:reader-password`. The last
   one prints the `DATABASE_URL` for the read-only role. Running it again replaces the password.
4. Import the repo in Vercel. Add `DATABASE_URL` for Production and Preview, and
   `NEXT_PUBLIC_SITE_URL` for Production if you use a custom domain. Leave the owner connection string out.
5. In Vercel's firewall, add a rate-limit rule for `/api/search`. The limit in the code
   is per server instance, so it does not cap total use.

Previews can share the production database because the app can only read. Neon's Vercel
integration (a branch per preview) is not needed, and it would supply the owner login.

## Checks

`npm run lint`, `npm run typecheck`, `npm test`, and after `npm run build`, `npm run smoke`,
which starts the site with an unreachable database and checks that the resume still loads.
CI runs all of these, and builds against a real Postgres server.
