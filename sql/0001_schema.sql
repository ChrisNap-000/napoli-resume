-- The whole schema. Safe to run again: it creates what is missing and keeps existing tables
-- and rows. It does not alter a table that already exists, so add or change a column with
-- ALTER TABLE in a new numbered file.

-- Who the resume is about. The CHECK allows only one row.
CREATE TABLE IF NOT EXISTS profile (
  id        int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  full_name text NOT NULL,
  headline  text NOT NULL,
  summary   text NOT NULL
);

CREATE TABLE IF NOT EXISTS contact_links (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  label      text NOT NULL UNIQUE,
  value      text NOT NULL,  -- the text shown
  url        text NOT NULL,  -- https:, mailto: or tel:
  sort_order int NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS organizations (
  id       bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name     text NOT NULL UNIQUE,
  location text
);

-- A job or a degree. The kind belongs here and not on the organization, because
-- one university can be both where someone studied and where they teach.
CREATE TABLE IF NOT EXISTS roles (
  id              bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  organization_id bigint NOT NULL REFERENCES organizations (id),
  kind            text NOT NULL CHECK (kind IN ('job', 'degree')),
  title           text NOT NULL,
  start_date      date,  -- may be unknown for a degree
  end_date        date,  -- first day after the role ended; NULL means current
  summary         text,
  sort_order      int NOT NULL DEFAULT 0,  -- breaks ties between current roles
  CHECK (kind = 'degree' OR start_date IS NOT NULL),
  CHECK (end_date IS NULL OR end_date > start_date),
  UNIQUE NULLS NOT DISTINCT (organization_id, title, start_date)
);

CREATE TABLE IF NOT EXISTS achievements (
  id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  role_id       bigint NOT NULL REFERENCES roles (id) ON DELETE CASCADE,
  body          text NOT NULL,
  url           text,
  sort_order    int NOT NULL DEFAULT 0,
  search_vector tsvector GENERATED ALWAYS AS (to_tsvector('english', body)) STORED
);

-- Professional certifications, newest first on the site.
CREATE TABLE IF NOT EXISTS certifications (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name       text NOT NULL,
  issuer     text NOT NULL,
  program    text,           -- the course series it belongs to, if any
  issued_on  date NOT NULL,  -- first of the month when only the month is known
  expires_on date,           -- NULL when it does not expire, or no date is given
  CHECK (expires_on > issued_on),
  UNIQUE (issuer, name)
);

CREATE TABLE IF NOT EXISTS projects (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name        text NOT NULL UNIQUE,
  description text NOT NULL,
  repo_url    text,
  demo_url    text
);

-- Headline results, each tied to the job or project it came from.
CREATE TABLE IF NOT EXISTS highlights (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  role_id    bigint REFERENCES roles (id) ON DELETE CASCADE,
  project_id bigint REFERENCES projects (id) ON DELETE CASCADE,
  value      text NOT NULL,  -- as shown, such as '80%'
  label      text NOT NULL UNIQUE,
  sort_order int NOT NULL DEFAULT 0,
  CHECK (num_nonnulls(role_id, project_id) = 1)
);

CREATE TABLE IF NOT EXISTS skills (
  id       bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name     text NOT NULL UNIQUE,
  category text NOT NULL
);

-- A skill can start or stop partway through a job. NULL means the job's own dates.
CREATE TABLE IF NOT EXISTS role_skills (
  role_id    bigint NOT NULL REFERENCES roles (id) ON DELETE CASCADE,
  skill_id   bigint NOT NULL REFERENCES skills (id) ON DELETE CASCADE,
  used_since date,
  used_until date,  -- the first day it was no longer used
  PRIMARY KEY (role_id, skill_id),
  CONSTRAINT role_skills_dates_check CHECK (used_until > used_since)
);

CREATE TABLE IF NOT EXISTS project_skills (
  project_id bigint NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
  skill_id   bigint NOT NULL REFERENCES skills (id) ON DELETE CASCADE,
  PRIMARY KEY (project_id, skill_id)
);

CREATE INDEX IF NOT EXISTS achievements_role_idx ON achievements (role_id);
CREATE INDEX IF NOT EXISTS achievements_search_idx ON achievements USING gin (search_vector);
CREATE INDEX IF NOT EXISTS highlights_role_idx ON highlights (role_id);
CREATE INDEX IF NOT EXISTS highlights_project_idx ON highlights (project_id);
CREATE INDEX IF NOT EXISTS role_skills_skill_idx ON role_skills (skill_id);
CREATE INDEX IF NOT EXISTS project_skills_skill_idx ON project_skills (skill_id);

-- Years per skill, from jobs only. range_agg merges overlapping jobs, so two held at once
-- count once. greatest() and least() ignore NULLs, so a missing date falls back to the job's.
CREATE OR REPLACE VIEW skill_experience AS
WITH dated AS (
   SELECT
      rs.skill_id
      ,greatest(r.start_date, rs.used_since) AS start_date
      ,least(coalesce(r.end_date, current_date), rs.used_until) AS end_date
   FROM role_skills rs
   JOIN roles r
      ON rs.role_id = r.id
   WHERE r.kind = 'job'
),
periods AS (
   SELECT
      skill_id
      ,range_agg(daterange(start_date, greatest(start_date, end_date))) AS spans
   FROM dated
   GROUP BY
      skill_id
)
SELECT
   s.id
   ,s.name
   ,s.category
   ,round(coalesce(sum(upper(span) - lower(span)), 0) / 365.25, 1) AS years
FROM skills s
LEFT JOIN periods p
   ON s.id = p.skill_id
LEFT JOIN LATERAL unnest(p.spans) AS span
   ON true
GROUP BY
   s.id
   ,s.name
   ,s.category;

-- The app connects as this role. It can read the resume tables and nothing else.
-- It starts without a login: `npm run db:reader-password` turns that on, so no
-- password ever appears in a migration.
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'resume_reader') THEN
    CREATE ROLE resume_reader NOLOGIN;
  END IF;
END
$$;

ALTER ROLE resume_reader SET default_transaction_read_only = on;
ALTER ROLE resume_reader SET statement_timeout = '5s';

GRANT USAGE ON SCHEMA public TO resume_reader;
GRANT SELECT ON
  profile, contact_links, organizations, roles, achievements, highlights, certifications,
  projects, skills, role_skills, project_skills, skill_experience
TO resume_reader;
