/** The view as written in sql/0001_schema.sql. A test keeps the two the same. */
export const skillExperienceSource = `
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
`.trim();
