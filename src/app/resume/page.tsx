import type { Metadata } from "next";
import { SkillTags } from "@/components/card";
import { getResume, type Resume } from "@/db/resume";
import { formatMonth, formatPeriod } from "@/lib/dates";

export const metadata: Metadata = { title: "Resume" };
export const revalidate = 86400;

function Section({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mt-9 scroll-mt-6 border-t border-line pt-7">
      <h2 className="mb-5 text-xl font-semibold tracking-tight">{title}</h2>
      <div className="space-y-7">{children}</div>
    </section>
  );
}

function RoleEntry({ role }: { role: Resume["jobs"][number] }) {
  return (
    <article className="break-inside-avoid">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className="font-semibold">{role.title}</h3>
        <p className="text-sm tabular-nums text-muted">{formatPeriod(role.start_date, role.end_date)}</p>
      </div>
      <p className="text-muted">{[role.organization, role.location].filter(Boolean).join(", ")}</p>
      {role.summary && <p className="mt-2">{role.summary}</p>}
      {role.achievements.length > 0 && (
        <ul className="mt-2.5 list-disc space-y-1.5 pl-5 leading-relaxed marker:text-muted">
          {role.achievements.map((a) => (
            <li key={a.body}>
              {a.body}
              {a.url && <> (<a href={a.url} className="text-accent underline underline-offset-4">view it</a>)</>}
            </li>
          ))}
        </ul>
      )}
      <SkillTags skills={role.skills} />
    </article>
  );
}

export default async function ResumePage() {
  const { profile, links, jobs, education, certifications, projects, skills } = await getResume();
  // Most-used first, as the query returns them, but with AI on top.
  const categories = [...new Set(skills.map((s) => s.category))].sort((a, b) => Number(b === "AI") - Number(a === "AI"));
  return (
    <div className="mx-auto max-w-3xl rounded-2xl border border-line bg-card p-5 sm:p-10 print:border-0 print:p-0">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{profile.full_name}</h1>
      <p className="mt-1 text-lg text-accent">{profile.headline}</p>
      <ul aria-label="Contact" className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
        {links.map((l) => (
          <li key={l.label}>
            <span className="text-muted">{l.label}: </span>
            <a href={l.url} className="break-all underline decoration-line underline-offset-4 hover:text-accent">{l.value}</a>
          </li>
        ))}
      </ul>
      <p className="mt-5 leading-relaxed">{profile.summary}</p>

      <Section title="Skills">
        <dl className="space-y-2">
          {categories.map((category) => (
            <div key={category} className="sm:grid sm:grid-cols-[12rem_1fr]">
              <dt className="font-medium">{category}</dt>
              <dd className="text-muted">{skills.filter((s) => s.category === category).map((s) => s.name).join(", ")}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <Section title="Experience">{jobs.map((r) => <RoleEntry key={r.id} role={r} />)}</Section>
      <Section title="Projects">
        {projects.map((p) => (
          <article key={p.name} className="break-inside-avoid">
            <h3 className="font-semibold">{p.name}</h3>
            <p className="mt-1 leading-relaxed">{p.description}</p>
            <p className="mt-1.5 flex gap-5 text-sm">
              {p.demo_url && <a href={p.demo_url} className="text-accent underline underline-offset-4">Live demo<span className="sr-only"> of {p.name}</span></a>}
              {p.repo_url && <a href={p.repo_url} className="text-accent underline underline-offset-4">Code<span className="sr-only"> for {p.name}</span></a>}
            </p>
          </article>
        ))}
      </Section>
      <Section title="Education">{education.map((r) => <RoleEntry key={r.id} role={r} />)}</Section>
      {certifications.length > 0 && (
        <Section id="certifications" title="Certifications">
          {certifications.map((c) => (
            <article key={c.name} className="break-inside-avoid">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <h3 className="font-semibold">{c.name}</h3>
                <p className="text-sm tabular-nums text-muted">
                  {formatMonth(c.issued_on)}{c.expires_on && `, ${c.expired ? "expired" : "expires"} ${formatMonth(c.expires_on)}`}
                </p>
              </div>
              <p className="text-muted">{[c.program, c.issuer].filter(Boolean).join(", ")}</p>
            </article>
          ))}
        </Section>
      )}
    </div>
  );
}
