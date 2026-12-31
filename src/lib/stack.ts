import pkg from "../../package.json";

export const REPO = "https://github.com/ChrisNap-000/napoli-resume";

// Read from package.json, so the pages keep up with upgrades.
const major = (version: string) => version.replace(/^\D+/, "").split(".")[0];
const { dependencies: deps, devDependencies: dev } = pkg;

type Note = { title: string; body: string };
export type Layer = { slug: string; title: string; summary: string; tools: Note[]; notes: Note[]; files: string[] };

export const layers: Layer[] = [
  { slug: "interface", title: "Interface", summary: "What you see and click.",
    tools: [
      { title: `React ${major(deps.react)}`, body: "Builds the screens from small reusable pieces, such as the cards and the timeline." },
      { title: `Tailwind CSS ${major(dev.tailwindcss)}`, body: "Handles the styling. Every color comes from one short list, with a light and a dark version of each." },
    ],
    notes: [
      { title: "Charts are HTML and CSS", body: "They are simple bars, so they need no chart library. That keeps pages light and lets screen readers read the numbers." },
      { title: "Filters run in your browser", body: "Choosing a skill or a job works on rows that are already on the page. Nothing is sent to the server, so it feels instant." },
      { title: "Only interactive parts need JavaScript", body: "The timeline, search and SQL windows do. The rest arrives as finished HTML." },
      { title: "One layout for every screen", body: "The sidebar becomes a bottom bar on phones, and the job details move from beside the timeline to below it." },
    ],
    files: ["src/components/career-dashboard.tsx", "src/components/search-box.tsx", "src/app/globals.css"] },
  { slug: "application", title: "Application", summary: "Turns database rows into pages and answers searches.",
    tools: [
      { title: `Next.js ${major(deps.next)}`, body: "Runs the pages and the search endpoint in one project, so there is no separate backend to maintain." },
      { title: `TypeScript ${major(dev.typescript)}`, body: "Describes the shape of each query result, so using a column that is not there is caught before release." },
    ],
    notes: [
      { title: "Pages are built ahead of time", body: "Each page is rebuilt about once a day and served as a finished file. Most visits never touch the database." },
      { title: "Search is the exception", body: "It runs a query while you wait. The endpoint limits how long a search can be and how often one visitor can ask." },
      { title: "One home for every query", body: "All the SQL sits in a single file, and Show the SQL prints from that same file. What you read is what ran." },
      { title: "Link previews are generated", body: "The image that appears when this site is shared is drawn from the same rows as the dashboard, so the two agree." },
    ],
    files: ["src/app/page.tsx", "src/app/api/search/route.ts", "src/db/queries.ts"] },
  { slug: "database", title: "Database", summary: "Stores the resume and does the math.",
    tools: [
      { title: "Postgres 18 on Neon", body: "Holds every job, skill and project as rows. Neon hosts it and can pause it when nothing is asking for data." },
      { title: "node-postgres", body: "Sends the SQL exactly as it appears in the code, with no layer in between that rewrites it." },
    ],
    notes: [], // The database page has its own, next to the schema.
    files: ["sql/0001_schema.sql", "seed/seed.sql", "src/db/queries.ts"] },
  { slug: "hosting", title: "Hosting", summary: "Puts the site online and keeps it there.",
    tools: [
      { title: "Vercel", body: "Builds the site from GitHub and serves the finished pages from a cache close to visitors." },
      { title: "Neon", body: "Runs Postgres as a service, so there is no database server for me to patch." },
      { title: "GitHub", body: "Holds the code, the schema and the resume data in one public repo." },
    ],
    notes: [
      { title: "It survives a database outage", body: "If a rebuild fails, the last good page stays up. Only search stops working, and it says so." },
      { title: "No sign-in, and nothing to break", body: "Anyone can view everything without an account. Behind the scenes, the site connects to the database with access that can only read, so visitors cannot change anything." },
      { title: "No secrets in the repo", body: "Passwords live in environment settings. The repo has a template that lists their names without values." },
      { title: "Repeat searches are free", body: "Search results are cached for a day, so a popular search reaches the database once." },
    ],
    files: ["next.config.ts", ".env.example", "README.md"] },
  { slug: "testing", title: "Testing", summary: "Catches mistakes before they reach the site.",
    tools: [
      { title: `Vitest ${major(dev.vitest)}`, body: "Runs the automated tests." },
      { title: "PGlite", body: "A real Postgres that runs in memory. Tests use actual SQL without needing a database server." },
      { title: "GitHub Actions", body: "Repeats every check on a clean machine each time the code is pushed." },
    ],
    notes: [
      { title: "Every query is tested", body: "Each one runs as the site's read-only user, so a missing permission shows up as a failed test." },
      { title: "The math is tested", body: "Overlapping jobs, skills used for part of a job and expired certifications each have their own test." },
      { title: "Failure is tested too", body: "One check starts the site with a database it cannot reach, then confirms the pages still load." },
      { title: "The setup is safe to repeat", body: "Tests run the schema and the data load twice and confirm that nothing is lost or duplicated." },
    ],
    files: ["tests/database.test.ts", "scripts/smoke.mjs", ".github/workflows/ci.yml"] },
  { slug: "ai", title: "AI", summary: "How I used AI to build this, and where I did not.",
    tools: [
      { title: "Claude Code", body: "Wrote the code, tests and SQL under my direction, working inside the project on my computer." },
    ],
    notes: [
      { title: "I set the direction", body: "I chose what to build, the order of the page, the metrics and the SQL style, and changed what did not work." },
      { title: "I decided the database schema", body: "I chose how the data is organized, such as giving certifications their own table and dating each skill to when I used it." },
      { title: "The facts come from me", body: "Jobs, dates, skills and certifications come from my resume or my own corrections." },
      { title: "Tests check the work", body: "AI can write code that looks right and is not. The same automated checks apply no matter who wrote the line." },
      { title: "No AI runs on this site", body: "Search is standard Postgres text search, not a language model, so it only returns what is really on my resume." },
    ],
    files: ["AGENTS.md", "tests/database.test.ts"] },
];
