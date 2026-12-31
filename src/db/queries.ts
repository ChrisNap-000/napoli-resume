// Every query the site runs. "Show the SQL" prints these same strings, so what a
// visitor reads is always what ran. Keep this file free of server-only imports:
// the search box uses it in the browser to display its query.

export type NamedQuery<Row> = { title: string; sql: string; readonly _row?: Row };

const define = <Row>(title: string, sql: string): NamedQuery<Row> => ({ title, sql: sql.trim() });

export type Profile = { full_name: string; headline: string; summary: string };

export const profile = define<Profile>("Profile", `
SELECT
   full_name
   ,headline
   ,summary
FROM profile
`);

export type ContactLink = { label: string; value: string; url: string };

export const contactLinks = define<ContactLink>("Contact links", `
SELECT
   label
   ,value
   ,url
FROM contact_links
ORDER BY
   sort_order
   ,id
`);

export type KeyFacts = { years_experience: number; jobs: number; skills: number; projects: number };

export const keyFacts = define<KeyFacts>("Key facts", `
WITH employment AS (
   -- range_agg merges overlapping jobs, so no month counts twice.
   SELECT
      range_agg(daterange(
         r.start_date
         ,greatest(r.start_date, coalesce(r.end_date, current_date))
      )) AS spans
   FROM roles r
   WHERE r.kind = 'job'
)
SELECT
   (
      SELECT
         round(coalesce(sum(upper(span) - lower(span)), 0) / 365.25, 1)
      FROM employment e
      CROSS JOIN unnest(e.spans) AS span
   ) AS years_experience
   ,(SELECT count(*) FROM roles WHERE kind = 'job') AS jobs
   ,(SELECT count(*) FROM skills) AS skills
   ,(SELECT count(*) FROM projects) AS projects
`);

export type Highlight = { value: string; label: string; source: string };

export const highlights = define<Highlight>("Results", `
SELECT
   h.value
   ,h.label
   ,coalesce(r.title, p.name) AS source
FROM highlights h
LEFT JOIN roles r
   ON h.role_id = r.id
LEFT JOIN projects p
   ON h.project_id = p.id
ORDER BY
   h.sort_order
   ,h.id
`);

export type Role = {
  id: number;
  title: string;
  organization: string;
  kind: "job" | "degree";
  location: string | null;
  start_date: string | null;
  end_date: string | null;
  summary: string | null;
  skills: string[];
};

export const timeline = define<Role>("Career timeline", `
SELECT
   r.id
   ,r.kind
   ,r.title
   ,o.name AS organization
   ,o.location
   ,r.start_date
   ,r.end_date
   ,r.summary
   ,coalesce(
      array_agg(s.name ORDER BY s.name) FILTER (WHERE s.id IS NOT NULL)
      ,'{}'
   ) AS skills
FROM roles r
JOIN organizations o
   ON r.organization_id = o.id
LEFT JOIN role_skills rs
   ON r.id = rs.role_id
LEFT JOIN skills s
   ON rs.skill_id = s.id
GROUP BY
   r.id
   ,o.id
ORDER BY
   r.end_date DESC NULLS FIRST
   ,r.sort_order
   ,r.start_date DESC
`);

export type Achievement = { role_id: number; body: string; url: string | null };

export const achievements = define<Achievement>("Achievements", `
SELECT
   role_id
   ,body
   ,url
FROM achievements
ORDER BY
   role_id
   ,sort_order
   ,id
`);

export type Project = {
  name: string;
  description: string;
  repo_url: string | null;
  demo_url: string | null;
  skills: string[];
};

export const projects = define<Project>("Projects", `
SELECT
   p.name
   ,p.description
   ,p.repo_url
   ,p.demo_url
   ,coalesce(
      array_agg(s.name ORDER BY s.name) FILTER (WHERE s.id IS NOT NULL)
      ,'{}'
   ) AS skills
FROM projects p
LEFT JOIN project_skills ps
   ON p.id = ps.project_id
LEFT JOIN skills s
   ON ps.skill_id = s.id
GROUP BY
   p.id
ORDER BY
   p.id
`);

export type SkillExperience = { name: string; category: string; years: number };

export const skillExperience = define<SkillExperience>("Skill experience", `
SELECT
   name
   ,category
   ,years
FROM skill_experience
ORDER BY
   years DESC
   ,name
`);

export type SkillUse = {
  skill: string;
  title: string;
  organization: string;
  start_date: string;
  end_date: string | null;
};

export const skillUse = define<SkillUse>("Jobs behind each skill", `
SELECT
   s.name AS skill
   ,r.title
   ,o.name AS organization
   ,greatest(r.start_date, rs.used_since) AS start_date
   ,least(r.end_date, rs.used_until) AS end_date
FROM role_skills rs
JOIN skills s
   ON rs.skill_id = s.id
JOIN roles r
   ON rs.role_id = r.id
JOIN organizations o
   ON r.organization_id = o.id
WHERE r.kind = 'job'
ORDER BY
   s.name
   ,r.end_date DESC NULLS FIRST
   ,r.sort_order
   ,r.start_date DESC
`);

export const skillExperienceView = define<{ definition: string }>("The skill_experience view", `
SELECT
   pg_get_viewdef('skill_experience'::regclass, true) AS definition
`);

export type Certification = { name: string; issuer: string; program: string | null; issued_on: string; expires_on: string | null; expired: boolean };

export const certifications = define<Certification>("Certifications", `
SELECT
   name
   ,issuer
   ,program
   ,issued_on
   ,expires_on
   ,coalesce(expires_on <= current_date, false) AS expired
FROM certifications
ORDER BY
   issued_on DESC
   ,name
`);

export type SearchResult = { kind: string; body: string; source: string; rank: number };

export const search = define<SearchResult>("Search", `
WITH documents AS (
   SELECT
      'Achievement' AS kind
      ,a.body AS body
      ,r.title || ', ' || o.name AS source
      ,a.search_vector AS search_vector
   FROM achievements a
   JOIN roles r
      ON a.role_id = r.id
   JOIN organizations o
      ON r.organization_id = o.id

   UNION ALL

   SELECT
      initcap(r.kind) AS kind
      ,r.title AS body
      ,o.name AS source
      ,to_tsvector('english', concat_ws(' ', r.title, o.name, r.summary)) AS search_vector
   FROM roles r
   JOIN organizations o
      ON r.organization_id = o.id

   UNION ALL

   SELECT
      'Project' AS kind
      ,p.name AS body
      ,p.description AS source
      ,to_tsvector('english', concat_ws(' ', p.name, p.description)) AS search_vector
   FROM projects p

   UNION ALL

   SELECT
      'Certification' AS kind
      ,c.name AS body
      ,concat_ws(', ', c.program, c.issuer) AS source
      ,to_tsvector('english', concat_ws(' ', c.name, c.program, c.issuer, 'certification')) AS search_vector
   FROM certifications c

   UNION ALL

   SELECT
      'Skill' AS kind
      ,s.name AS body
      ,coalesce('Used in ' || string_agg(r.title, '; ' ORDER BY r.start_date DESC), s.category) AS source
      ,to_tsvector('english', s.name) AS search_vector
   FROM skills s
   LEFT JOIN role_skills rs
      ON s.id = rs.skill_id
   LEFT JOIN roles r
      ON rs.role_id = r.id
   GROUP BY
      s.id
)
SELECT
   d.kind
   ,d.body
   ,d.source
   ,ts_rank(d.search_vector, q) AS rank
FROM documents d
CROSS JOIN websearch_to_tsquery('english', $1) AS q
WHERE d.search_vector @@ q
ORDER BY
   rank DESC
   ,d.kind
   ,d.body
LIMIT 10
`);

export type SchemaColumn = {
  table_name: string;
  column_name: string;
  data_type: string;
  required: boolean;
  is_primary: boolean;
  references_table: string | null;
};

export const schemaColumns = define<SchemaColumn>("Schema, read from the catalog", `
SELECT
   c.relname AS table_name
   ,a.attname AS column_name
   ,format_type(a.atttypid, a.atttypmod) AS data_type
   ,a.attnotnull AS required
   ,coalesce(bool_or(k.contype = 'p'), false) AS is_primary
   ,max(k.confrelid::regclass::text) FILTER (WHERE k.contype = 'f') AS references_table
FROM pg_class c
JOIN pg_attribute a
   ON c.oid = a.attrelid
   AND a.attnum > 0
   AND NOT a.attisdropped
LEFT JOIN pg_constraint k
   ON c.oid = k.conrelid
   AND a.attnum = ANY (k.conkey)
   AND k.contype IN ('p', 'f')
WHERE c.relnamespace = 'public'::regnamespace
   AND c.relkind = 'r'
   AND has_table_privilege(c.oid, 'SELECT')
GROUP BY
   c.relname
   ,a.attnum
   ,a.attname
   ,a.atttypid
   ,a.atttypmod
   ,a.attnotnull
ORDER BY
   c.relname
   ,a.attnum
`);

export const searchPlan = define<{ "QUERY PLAN": string }>("The plan Postgres picks for searching achievements", `
EXPLAIN (COSTS OFF)
SELECT
   body
FROM achievements
WHERE search_vector @@ websearch_to_tsquery('english', 'reporting')
`);
