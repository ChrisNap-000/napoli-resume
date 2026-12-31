# Database schema

**Status:** 11 tables, 6 indexes, 1 view and a read-only role, all in one file
and in Neon. The resume rows are loaded.

| File | What it does |
|---|---|
| [`sql/0001_schema.sql`](../sql/0001_schema.sql) | Creates the tables, indexes, view and `resume_reader`, the website's read-only role. Safe to run again |
| [`seed/seed.sql`](../seed/seed.sql) | Inserts the resume: 110 rows |

## Diagram

```mermaid
erDiagram
  organizations ||--o{ roles : "has"
  roles ||--o{ achievements : "has"
  roles ||--o{ highlights : "has"
  projects ||--o{ highlights : "has"
  roles ||--o{ role_skills : ""
  skills ||--o{ role_skills : ""
  projects ||--o{ project_skills : ""
  skills ||--o{ project_skills : ""
  profile {
    int id PK
    text full_name
    text headline
    text summary
  }
  contact_links {
    bigint id PK
    text label UK
    text value
    text url
    int sort_order
  }
  organizations {
    bigint id PK
    text name UK
    text location
  }
  roles {
    bigint id PK
    bigint organization_id FK
    text kind
    text title
    date start_date
    date end_date
    text summary
    int sort_order
  }
  achievements {
    bigint id PK
    bigint role_id FK
    text body
    text url
    int sort_order
    tsvector search_vector
  }
  certifications {
    bigint id PK
    text name
    text issuer
    text program
    date issued_on
    date expires_on
  }
  highlights {
    bigint id PK
    bigint role_id FK
    bigint project_id FK
    text value
    text label UK
    int sort_order
  }
  projects {
    bigint id PK
    text name UK
    text description
    text repo_url
    text demo_url
  }
  skills {
    bigint id PK
    text name UK
    text category
  }
  role_skills {
    bigint role_id PK, FK
    bigint skill_id PK, FK
    date used_since
    date used_until
  }
  project_skills {
    bigint project_id PK, FK
    bigint skill_id PK, FK
  }
```

`profile`, `contact_links` and `certifications` stand alone because the database describes one person.

## Tables

| Table | One row is | Rows | Resume section |
|---|---|---|---|
| `profile` | The person. Only one row is allowed | 1 | Name, summary |
| `contact_links` | A way to get in touch | 5 | Header |
| `organizations` | An employer, program or school | 5 | Experience, education |
| `roles` | A job or a degree | 7 | Experience (5), education (2) |
| `achievements` | One bullet under a job | 15 | Experience bullets |
| `certifications` | A certification | 8 | Education and certifications |
| `highlights` | A headline result from a job or project | 3 | Experience bullets, my finance app |
| `projects` | A personal project | 4 | Personal projects |
| `skills` | A skill and its category | 21 | Skills |
| `role_skills` | A skill used in a job or degree | 35 | Matched from the bullets, then checked and extended by me |
| `project_skills` | A skill used in a project | 6 | Matched from the project links |

## Rules the database enforces

- **`roles.kind`** is `job` or `degree`.
- **`roles.start_date`** is required for a job and optional for a degree.
- **`roles.end_date`** must be after the start. Empty means current. It holds the first day
  *after* the role ended, so "May 2024" is stored as `2024-06-01`. That keeps month counts exact.
- **`role_skills.used_since`** is optional, for a skill picked up partway through a job. Empty means
  from the job's first day. The view ignores any time before the job started.
- **`role_skills.used_until`** is optional, for a skill dropped partway through a job. It must be after `used_since`.
- **`highlights`** must point to exactly one job or one project.
- **`certifications.issued_on`** is required. Use the first of the month when only the month is known.
- **`certifications.expires_on`** is optional and must be after `issued_on`. The site marks the
  certification as expired once that date passes.
- **No duplicates:** the same certification from the same issuer, names of organizations, projects and skills, contact labels, and the
  same title at the same organization with the same start date.
- **Deletes:** removing a role, project or skill also removes its links (and a role's
  achievements). An organization that still has roles cannot be removed.
- **`achievements.search_vector`** is filled in by Postgres and powers the search box.

## View and indexes

`skill_experience` gives the years per skill. It counts jobs only, between `used_since`
and `used_until` if they are set, and merges overlapping dates so two jobs held at once are not counted twice.

Five indexes support joins (`role_id` in `achievements`, `role_id` and `project_id` in `highlights`, and
`skill_id` in both link tables). A sixth, a GIN index, supports search. The data is small enough that Postgres will usually
skip it; it is there to show the design.

## Access

| Role | Used by | Can do |
|---|---|---|
| Neon owner | Migration and seed scripts, on my computer | Everything |
| `resume_reader` | The website | `SELECT` on these tables and the view, 5 seconds per query |

## Design decisions

| Change | Why |
|---|---|
| `kind` moved from `organizations` to `roles` | Saint Joseph's University is both a school and an employer |
| `start_date` optional for degrees | A resume often gives only a graduation date. Both degrees here have a start date |
| `roles.sort_order` added | Lists Reporting Analyst before the newer Adjunct Professor job |
| `achievements.url` added | The organic foods bullet links to a dashboard |
| `profile` and `contact_links` added | Puts the whole resume in the database |
| `role_skills.used_since` added | GitHub Actions, prompt engineering and Snowflake began after the LevelUP job did |
| `role_skills.used_until` added | Snowflake replaced SQL Server at LevelUP in January 2026 |
| `certifications` added | A certification is neither a job nor a degree |
| `highlights` added | Holds the result numbers at the top of the dashboard |
| `skill_experience` counts jobs only | A degree should not add years to a skill |

## Where the data differs from the PDF resume

- **Left out:** home city and zip code.
- **Added:** degree start dates, GitHub and Tableau Public profile links, the headline, SQL Server
  and Azure Synapse as skills, and longer project descriptions.
- **Only in the app:** three certifications. The PDF leaves out two beginner courses and the
  expired Alteryx micro-credential.
- **Shortened:** the LevelUP data governance bullet.
- **Reworded:** a few dashes became commas or parentheses. The degree's major and GPA are
  in `roles.summary`.

## Commands

```sh
npm run db:migrate          # applies any new numbered file in sql/
npm run db:seed             # deletes all rows in these tables, then inserts the resume
npm run db:reader-password  # turns on the website's read-only login
```
