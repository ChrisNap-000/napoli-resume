import Image from "next/image";
import Link from "next/link";
import { CareerDashboard } from "@/components/career-dashboard";
import { Icon } from "@/components/icon";
import { SearchBox } from "@/components/search-box";
import { ShowSql, SqlPanel } from "@/components/show-sql";
import { SqlDialog } from "@/components/sql-dialog";
import { run } from "@/db/client";
import * as queries from "@/db/queries";
import { getResume } from "@/db/resume";
import headshot from "@/images/headshot.webp";
import { formatMonth } from "@/lib/dates";
import { siteUrl } from "@/lib/site";

export const revalidate = 86400;

// The one certification shown in the intro. The newest is used if this name is not found.
const FEATURED_CERTIFICATION = "Applied Machine Learning: Algorithms";

export default async function DashboardPage() {
  const { profile, links, facts, roles, timeline, achievements, skills, projects, certifications } = await getResume();
  const [skillUse, highlights] = await Promise.all([run(queries.skillUse), run(queries.highlights)]);
  const current = roles.filter((r) => r.kind === "job" && !r.end_date);
  const certification = certifications.find((c) => c.name === FEATURED_CERTIFICATION) ?? certifications[0];
  const stats = [
    { label: "Years in analytics roles", value: facts.years_experience.toFixed(1) },
    { label: "Roles held", value: facts.jobs },
    { label: "Skills", value: facts.skills },
    { label: "Featured projects", value: facts.projects },
  ];

  // Tells search engines who this page is about.
  const person = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    mainEntity: {
      "@type": "Person",
      name: profile.full_name,
      description: profile.summary,
      url: siteUrl,
      image: new URL(headshot.src, siteUrl).href,
      jobTitle: current.map((r) => r.title),
      worksFor: current.map((r) => ({ "@type": "Organization", name: r.organization })),
      knowsAbout: skills.map((s) => s.name),
      sameAs: links.map((l) => l.url).filter((url) => url.startsWith("https:")),
    },
  };

  return (
    <div className="space-y-5">
      <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replaceAll("<", "\\u003c") }} />
      <SearchBox />
      <section className="grid gap-x-8 gap-y-6 rounded-2xl border border-line bg-card p-5 sm:p-8 xl:grid-cols-[minmax(0,1fr)_16rem]">
        <div>
          <div className="flex items-center gap-4 sm:gap-6">
            <Image src={headshot} alt={`Portrait of ${profile.full_name}`} width={112} height={112} preload unoptimized
              className="size-20 shrink-0 rounded-2xl object-cover sm:size-28" />
            <div>
              <h1 className="text-2xl font-semibold tracking-tight sm:text-4xl">{profile.full_name}</h1>
              <p className="mt-1 text-accent sm:text-lg">{profile.headline}</p>
            </div>
          </div>
          <p className="mt-4 max-w-[68ch] leading-relaxed text-muted">{profile.summary}</p>
          <ul aria-label="Contact" className="mt-5 flex flex-wrap gap-2">
            {links.map((l) => (
              <li key={l.label}>
                <a href={l.url} title={l.value}
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-line px-3 text-sm font-medium hover:border-accent hover:text-accent">
                  {/^(mailto|tel):/.test(l.url) ? l.value : <>{l.label}<Icon name="external" className="size-4 text-muted" /></>}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl bg-sunken p-5 xl:self-start">
          <h2 className="text-sm font-medium text-muted">Current roles</h2>
          <ul className="mt-3 space-y-3">
            {current.map((r) => (
              <li key={r.id}>
                <p className="font-medium">{r.title}</p>
                <p className="text-sm text-muted">{r.organization}</p>
              </li>
            ))}
          </ul>
          {certification && (
            <>
              <h2 className="mt-5 border-t border-line pt-4 text-sm font-medium text-muted">Certifications</h2>
              <p className="mt-3 font-medium">{certification.name}</p>
              <p className="text-sm text-muted">{certification.issuer}, {formatMonth(certification.issued_on)}</p>
              {certifications.length > 1 && (
                <Link href="/resume#certifications" className="mt-3 inline-block text-sm font-medium text-accent hover:underline">
                  {certifications.length - 1} more on the resume page
                </Link>
              )}
            </>
          )}
        </div>
      </section>

      <section aria-label="Key facts" className="rounded-2xl border border-line bg-card p-5 sm:px-8 sm:py-6">
        <dl className="mb-6 grid gap-x-8 gap-y-5 border-b border-line pb-6 sm:grid-cols-3">
          {highlights.map((h) => (
            <div key={h.label} className="flex flex-col-reverse justify-end">
              <dt><span className="font-medium">{h.label}</span><span className="block text-sm text-muted">{h.source}</span></dt>
              <dd className="text-4xl font-semibold tracking-tight text-accent">{h.value}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
          <dl className="grid basis-full grid-cols-2 gap-x-8 gap-y-5 md:flex-1 md:basis-0 md:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="flex flex-col-reverse justify-end">
                <dt className="text-sm text-muted">{s.label}</dt>
                <dd className="text-3xl font-semibold tracking-tight">{s.value}</dd>
              </div>
            ))}
          </dl>
          <SqlDialog title={queries.keyFacts.title}>
            <SqlPanel query={queries.keyFacts} rows={[facts]} />
            <h3 className="mt-8 mb-3 font-semibold">{queries.highlights.title}</h3>
            <SqlPanel query={queries.highlights} rows={highlights} />
          </SqlDialog>
        </div>
      </section>

      <CareerDashboard
        roles={roles}
        skills={skills}
        skillUse={skillUse}
        projects={projects}
        today={new Date().toISOString().slice(0, 10)}
        skillsSql={
          <SqlDialog title={queries.skillExperience.title}>
            <SqlPanel query={queries.skillExperience} rows={skills}
              note="The overlap logic lives in a view. Its definition is on the Database page, under Stack." />
            <h3 className="mt-8 mb-3 font-semibold">{queries.skillUse.title}, for the tooltips</h3>
            <SqlPanel query={queries.skillUse} rows={skillUse} />
          </SqlDialog>
        }
        timelineSql={<ShowSql query={queries.timeline} rows={timeline}
          note="This runs about once a day when the page is rebuilt. The skill filter works in your browser on these rows." />}
        achievementsSql={<ShowSql query={queries.achievements} rows={achievements} />}
        projectsSql={<ShowSql query={queries.projects} rows={projects} />}
      />
    </div>
  );
}
