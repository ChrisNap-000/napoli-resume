import "server-only";
import { run } from "./client";
import * as q from "./queries";

/** Everything the resume page and the PDF need. */
export async function getResume() {
  const [[profile], links, [facts], roles, achievements, projects, skills, certifications] = await Promise.all([
    run(q.profile),
    run(q.contactLinks),
    run(q.keyFacts),
    run(q.timeline),
    run(q.achievements),
    run(q.projects),
    run(q.skillExperience),
    run(q.certifications),
  ]);
  const withAchievements = roles.map((role) => ({
    ...role,
    achievements: achievements.filter((a) => a.role_id === role.id),
  }));
  return {
    profile,
    links,
    facts,
    projects,
    skills,
    certifications,
    achievements,
    roles: withAchievements,
    timeline: roles,
    jobs: withAchievements.filter((r) => r.kind === "job"),
    education: withAchievements.filter((r) => r.kind === "degree"),
  };
}

export type Resume = Awaited<ReturnType<typeof getResume>>;
