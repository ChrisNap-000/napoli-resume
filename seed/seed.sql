-- Resume content. Edit here, then run `npm run db:seed`, which replaces every row.
--
-- Rules that keep the numbers right:
--   * end_date is the first day after the role ended, so a job ending in May 2024
--     has 2024-06-01. NULL means current.
--   * role_skills lists only skills the resume ties to that job. A skill with no
--     job is still listed on the site, but gets no years.
--   * Ids are looked up with LEFT JOINs on purpose: a misspelled name becomes a
--     NULL id and the seed fails, instead of quietly dropping the row.

TRUNCATE profile, contact_links, organizations, roles, achievements, highlights, projects, skills, role_skills, project_skills, certifications
  RESTART IDENTITY CASCADE;

INSERT INTO profile (full_name, headline, summary) VALUES
  ('Christopher Napoli', 'AI & Business Intelligence',
   'Analytics professional who builds AI agents for work and personal projects, and teaches AI in Business at the university level. Uses Claude Code to develop agents, automate workflows, and put AI governance into practice, backed by a full BI stack (SQL, Python, Snowflake, Alteryx, Power BI, Tableau) and a Master''s degree in Business Intelligence & Analytics.');

INSERT INTO contact_links (sort_order, label, value, url) VALUES
  (1, 'Email', 'Chris.Napoli00@gmail.com', 'mailto:Chris.Napoli00@gmail.com'),
  (2, 'Phone', '732-585-0616', 'tel:7325850616'),
  (3, 'LinkedIn', 'linkedin.com/in/christopher-napoli', 'https://www.linkedin.com/in/christopher-napoli'),
  (4, 'GitHub', 'github.com/ChrisNap-000', 'https://github.com/ChrisNap-000'),
  (5, 'Tableau Public', 'public.tableau.com/app/profile/chris6692', 'https://public.tableau.com/app/profile/chris6692');

INSERT INTO organizations (name, location) VALUES
  ('LevelUP Human Capital Services', 'New York, NY'),
  ('Saint Joseph''s University', 'Philadelphia, PA'),
  ('Resilient Food Systems Infrastructure Program', 'Philadelphia, PA'),
  ('HSO (Microsoft Dynamics & Power Platform consultancy)', 'New York, NY'),
  ('Makeover Monday', 'Philadelphia, PA');

INSERT INTO roles (organization_id, kind, title, start_date, end_date, sort_order, summary)
SELECT o.id, v.kind, v.title, v.start_date::date, v.end_date::date, v.sort_order, v.summary
FROM (VALUES
  ('LevelUP Human Capital Services', 'job', 'Reporting Analyst', '2025-04-01', NULL, 1, NULL),
  ('Saint Joseph''s University', 'job', 'Adjunct Professor', '2026-08-01', NULL, 2, NULL),
  ('Resilient Food Systems Infrastructure Program', 'job', 'Tableau Analyst, Graduate Assistant', '2024-08-01', '2025-05-01', 0, NULL),
  ('HSO (Microsoft Dynamics & Power Platform consultancy)', 'job', 'Data Analyst Intern', '2023-05-01', '2024-10-01', 0, NULL),
  ('Makeover Monday', 'job', 'Data Wrangling & Visualization Administrator', '2023-08-01', '2024-06-01', 0, NULL),
  ('Saint Joseph''s University', 'degree', 'Master of Science, Business Intelligence & Analytics', '2024-05-01', '2025-06-01', 0, 'GPA: 4.00'),
  ('Saint Joseph''s University', 'degree', 'Bachelor of Science, Business Administration', '2020-08-01', '2024-06-01', 0, 'Major: Business Intelligence & Analytics. GPA: 3.69')
) AS v (organization, kind, title, start_date, end_date, sort_order, summary)
LEFT JOIN organizations o ON o.name = v.organization;

INSERT INTO achievements (role_id, sort_order, body, url)
SELECT r.id, v.sort_order, v.body, v.url
FROM (VALUES
  ('Reporting Analyst', 1, 'Built an AI governance system in Claude Code, using subagents and skills to evaluate proposed AI agents on usability, data sensitivity, scalability, and maintainability, then approve, reject, or escalate each one to human review', NULL),
  ('Reporting Analyst', 2, 'Led the migration of 20 reports from Tableau to Power BI, optimizing custom SQL queries to reduce refresh time by 7%', NULL),
  ('Reporting Analyst', 3, 'Implemented Power BI gateways and row-level security across 5 departments, improving data governance', NULL),
  ('Adjunct Professor', 1, 'Teach AI in Business, an undergraduate course covering practical AI use cases, adoption strategy, and the organizational impact of AI tools in industry', NULL),
  ('Adjunct Professor', 2, 'Connect AI to decision support systems, business analytics, and data-driven decision making through lectures and case studies', NULL),
  ('Adjunct Professor', 3, 'Guide students through hands-on Tableau and Excel projects while managing full course logistics (syllabus design, lecture planning, and exam scheduling) for a class of 35 students', NULL),
  ('Tableau Analyst, Graduate Assistant', 1, 'Developed a Tableau dashboard to track grant funds supporting the organic food supply chain', NULL),
  ('Tableau Analyst, Graduate Assistant', 2, 'Cleaned and standardized public datasets in Alteryx, reducing manual prep time by 80% and improving data reliability for grant reporting', NULL),
  ('Tableau Analyst, Graduate Assistant', 3, 'Cleaned and assessed survey data to track consumer sentiment toward organic foods, building a Tableau dashboard to visualize the results', 'https://public.tableau.com/app/profile/chris6692/viz/OrganicsSurveyDashboard/Summary'),
  ('Data Analyst Intern', 1, 'Extracted metadata from in-development client reports using Python, then built a parameterized Power BI data dictionary report that could be applied to any data project across the company', NULL),
  ('Data Analyst Intern', 2, 'Migrated a client database to Azure Synapse using SQL Server Management Studio with zero downtime', NULL),
  ('Data Analyst Intern', 3, 'Built demo Power BI reports for client pitches, directly contributing to signed client engagements', NULL),
  ('Data Wrangling & Visualization Administrator', 1, 'Trained 100 business students per semester on Tableau and Alteryx through a student-run peer education program', NULL),
  ('Data Wrangling & Visualization Administrator', 2, 'Designed hands-on curriculum for constructing clear, decision-ready data visualizations', NULL),
  ('Data Wrangling & Visualization Administrator', 3, 'Delivered in-class presentations on visualization best practices to 5 course sections per semester', NULL)
) AS v (role, sort_order, body, url)
LEFT JOIN roles r ON r.title = v.role;

-- Every certification. The PDF resume lists only the most relevant ones.
INSERT INTO certifications (name, issuer, program, issued_on, expires_on) VALUES
  ('Claude Code 101', 'Anthropic', 'Claude Academy', '2026-08-01', NULL),
  ('Introduction to Artificial Intelligence', 'LinkedIn Learning', NULL, '2026-03-01', NULL),
  ('Applied Machine Learning: Foundations', 'LinkedIn Learning', NULL, '2026-01-01', NULL),
  ('Applied Machine Learning: Algorithms', 'LinkedIn Learning', NULL, '2025-11-01', NULL),
  ('Advanced SQL for Query Tuning and Performance Optimization', 'LinkedIn Learning', NULL, '2025-10-01', NULL),
  ('Complete Your First Project in SQL', 'LinkedIn Learning', NULL, '2025-10-01', NULL),
  ('Alteryx Foundational Micro-Credential', 'Alteryx', NULL, '2023-10-01', '2025-10-01'),
  ('Azure Data Fundamentals', 'Microsoft', NULL, '2023-06-01', NULL);

INSERT INTO skills (name, category) VALUES
  ('Tableau', 'BI & Visualization'), ('Power BI', 'BI & Visualization'),
  ('SQL', 'Data & Programming'), ('Python', 'Data & Programming'), ('Alteryx', 'Data & Programming'),
  ('Access', 'Data & Programming'), ('GitHub Actions', 'Data & Programming'), ('Snowflake', 'Data & Programming'),
  ('SQL Server', 'Data & Programming'), ('Azure Synapse', 'Data & Programming'),
  ('AI agent development', 'AI'), ('Claude Code', 'AI'), ('Prompt engineering', 'AI'), ('AI governance', 'AI'),
  ('Excel', 'Productivity'), ('PowerPoint', 'Productivity'), ('Word', 'Productivity'),
  ('Public speaking', 'Professional'), ('Presentation design', 'Professional'),
  ('Team leadership', 'Professional'), ('Time management', 'Professional');

INSERT INTO role_skills (role_id, skill_id)
SELECT r.id, s.id
FROM (VALUES
  ('Reporting Analyst', 'Tableau'), ('Reporting Analyst', 'Power BI'), ('Reporting Analyst', 'SQL'),
  ('Reporting Analyst', 'Claude Code'), ('Reporting Analyst', 'AI agent development'),
  ('Reporting Analyst', 'Python'),
  ('Adjunct Professor', 'Tableau'), ('Adjunct Professor', 'Public speaking'),
  ('Adjunct Professor', 'AI agent development'),
  ('Adjunct Professor', 'Prompt engineering'), ('Adjunct Professor', 'AI governance'),
  ('Tableau Analyst, Graduate Assistant', 'Tableau'), ('Tableau Analyst, Graduate Assistant', 'Alteryx'),
  ('Data Analyst Intern', 'SQL Server'), ('Data Analyst Intern', 'Azure Synapse'),
  ('Data Analyst Intern', 'Python'), ('Data Analyst Intern', 'Power BI'), ('Data Analyst Intern', 'SQL'),
  ('Data Wrangling & Visualization Administrator', 'Tableau'),
  ('Data Wrangling & Visualization Administrator', 'Alteryx'),
  ('Data Wrangling & Visualization Administrator', 'Power BI'),
  ('Data Wrangling & Visualization Administrator', 'SQL'),
  ('Data Wrangling & Visualization Administrator', 'Public speaking')
) AS v (role, skill)
LEFT JOIN roles r ON r.title = v.role
LEFT JOIN skills s ON s.name = v.skill;

INSERT INTO projects (name, description, repo_url, demo_url) VALUES
  ('Personal Finance Dashboard', 'AI-assisted finance app, built with Claude Code, with an AI chat that answers questions about bank and investment data using read-only SQL in Postgres. Syncs accounts through Plaid and reports cash flow, budget, net worth and investments. A Claude Code budget agent scores each month in 10 areas and suggests the next budget. The live demo runs on sample data',
   'https://github.com/ChrisNap-000/finance-dashboard-demo', 'https://finance-dashboard-demo-amber.vercel.app'),
  ('Organic Foods Survey Dashboard', 'Tableau dashboard of survey answers from more than 6,400 people: how they see organic foods and how much more they would pay for them. A real project that people use, built as a graduate assistant at Saint Joseph''s University',
   NULL, 'https://public.tableau.com/app/profile/chris6692/viz/OrganicsSurveyDashboard/Summary'),
  ('Heart Disease Risk Prediction Model', 'Machine learning model (logistic regression) predicting heart disease risk from patient data. Graduate team project; the repo holds my part, the data cleaning and logistic regression',
   'https://github.com/ChrisNap-000/heart-disease-risk-model', NULL),
  ('Paupack Women''s Lacrosse Stat Tracking', 'Dashboard tracking real game and player statistics for women''s lacrosse. The live version has a demo mode with test data',
   'https://github.com/ChrisNap-000/WomenPaupackLaxStatTracking', 'https://paupacklaxstattracking.streamlit.app');

-- Each headline result names the job or the project it came from. The 90% is an estimate:
-- about 2 hours by hand, against 12 minutes or less with the budget agent and a check of its work.
INSERT INTO highlights (role_id, project_id, sort_order, value, label)
SELECT r.id, p.id, v.sort_order, v.value, v.label
FROM (VALUES
  (NULL, 'Personal Finance Dashboard', 1, '90%', 'Reduction in budget review time with AI'),
  ('Tableau Analyst, Graduate Assistant', NULL, 2, '80%', 'Less manual data prep time'),
  ('Adjunct Professor', NULL, 3, '35', 'Students taught per semester')
) AS v (role, project, sort_order, value, label)
LEFT JOIN roles r ON r.title = v.role
LEFT JOIN projects p ON p.name = v.project;

-- Every job and degree used Excel.
INSERT INTO role_skills (role_id, skill_id)
SELECT r.id, s.id
FROM roles r
CROSS JOIN skills s
WHERE s.name = 'Excel';

-- Skills used for only part of a job. Snowflake replaced SQL Server in January 2026.
INSERT INTO role_skills (role_id, skill_id, used_since, used_until)
SELECT r.id, s.id, v.used_since::date, v.used_until::date
FROM (VALUES
  ('Reporting Analyst', 'GitHub Actions', '2025-05-01', NULL),
  ('Reporting Analyst', 'Prompt engineering', '2025-05-01', NULL),
  ('Reporting Analyst', 'AI governance', '2026-01-01', NULL),
  ('Reporting Analyst', 'Snowflake', '2026-01-01', NULL),
  ('Reporting Analyst', 'SQL Server', NULL, '2026-01-01')
) AS v (role, skill, used_since, used_until)
LEFT JOIN roles r ON r.title = v.role
LEFT JOIN skills s ON s.name = v.skill;

INSERT INTO project_skills (project_id, skill_id)
SELECT p.id, s.id
FROM (VALUES
  ('Personal Finance Dashboard', 'SQL'),
  ('Personal Finance Dashboard', 'GitHub Actions'),
  ('Personal Finance Dashboard', 'Claude Code'),
  ('Heart Disease Risk Prediction Model', 'Python'),
  ('Organic Foods Survey Dashboard', 'Tableau'),
  ('Paupack Women''s Lacrosse Stat Tracking', 'Python')
) AS v (project, skill)
LEFT JOIN projects p ON p.name = v.project
LEFT JOIN skills s ON s.name = v.skill;
