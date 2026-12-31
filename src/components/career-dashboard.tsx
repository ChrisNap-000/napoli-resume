"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Card, SkillTags } from "@/components/card";
import { Icon } from "@/components/icon";
import { useTooltip } from "@/components/tooltip";
import type { Project, SkillExperience, SkillUse } from "@/db/queries";
import type { Resume } from "@/db/resume";
import { formatDuration, formatPeriod, toYear } from "@/lib/dates";
import { projectImages } from "@/lib/project-images";

type Props = {
  roles: Resume["roles"];
  skills: SkillExperience[];
  skillUse: SkillUse[];
  projects: Project[];
  today: string;
  skillsSql: React.ReactNode;
  timelineSql: React.ReactNode;
  achievementsSql: React.ReactNode;
  projectsSql: React.ReactNode;
};

const fill = { job: "bg-job", degree: "bg-degree" };

function SkillTip({ skill, uses, projects }: { skill: SkillExperience; uses: SkillUse[]; projects: Project[] }) {
  return (
    <>
      <p className="text-base font-semibold">{skill.years.toFixed(1)} years</p>
      <p className="text-muted">{skill.name}, {skill.category}</p>
      <ul className="mt-2.5 space-y-2 border-t border-line pt-2.5">
        {uses.map((u) => (
          <li key={`${u.title} ${u.start_date}`}>
            <p className="font-medium">{u.title}</p>
            <p className="text-xs text-muted">{formatPeriod(u.start_date, u.end_date)}</p>
          </li>
        ))}
      </ul>
      {projects.length > 0 && (
        <p className="mt-2.5 border-t border-line pt-2.5 text-xs text-muted">
          Also in {projects.length} featured {projects.length === 1 ? "project" : "projects"}
        </p>
      )}
    </>
  );
}

function RoleTip({ role, today }: { role: Props["roles"][number]; today: string }) {
  return (
    <>
      {role.start_date && <p className="text-base font-semibold">{formatDuration(role.start_date, role.end_date ?? today)}</p>}
      <p className="font-medium">{role.title}</p>
      <p className="text-muted">{role.organization}</p>
      <p className="mt-1 text-xs text-muted">{formatPeriod(role.start_date, role.end_date)}</p>
      {(role.skills.length > 0 || role.summary) && (
        <p className="mt-2.5 border-t border-line pt-2.5 text-xs text-muted">
          {role.skills.length > 0 ? role.skills.join(", ") : role.summary}
        </p>
      )}
    </>
  );
}

export function CareerDashboard({ roles, skills, skillUse, projects, today, ...sql }: Props) {
  const [skill, setSkill] = useState("");
  const [roleId, setRoleId] = useState(roles[0]?.id);
  const { bind, tooltip } = useTooltip();
  const filter = useRef<HTMLSelectElement>(null);

  // The skills chart sits below what it filters, so go up to show the result.
  function pickSkill(name: string) {
    setSkill(name);
    if (!name) return;
    filter.current?.focus({ preventScroll: true });
    filter.current?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  const charted = skills.filter((s) => s.years > 0);
  const shownRoles = skill ? roles.filter((r) => r.skills.includes(skill)) : roles;
  const shownProjects = skill ? projects.filter((p) => p.skills.includes(skill)) : projects;
  // If the filter hides the selected role, fall back to the first one still shown.
  const selected = shownRoles.find((r) => r.id === roleId) ?? shownRoles[0];

  const maxYears = Math.max(1, ...charted.map((s) => s.years));
  const now = toYear(today);
  const first = Math.floor(Math.min(now, ...roles.flatMap((r) => [r.start_date, r.end_date]).filter((d) => d !== null).map(toYear)));
  const last = Math.max(first + 1, Math.ceil(now));
  const at = (year: number) => ((year - first) / (last - first)) * 100;
  const step = Math.ceil((last - first) / 5);
  const ticks = Array.from({ length: Math.floor((last - first) / step) + 1 }, (_, i) => first + i * step);

  return (
    <>
      <div className="flex flex-wrap items-center gap-3 pt-3">
        <label htmlFor="skill" className="text-sm font-medium">Filter by skill</label>
        <select id="skill" ref={filter} value={skill} onChange={(e) => setSkill(e.target.value)}
          className="h-10 min-w-48 scroll-mt-6 rounded-lg border border-line bg-card px-3">
          <option value="">All skills</option>
          {charted.map((s) => <option key={s.name}>{s.name}</option>)}
        </select>
        {skill && (
          <button type="button" onClick={() => setSkill("")} className="h-10 cursor-pointer rounded-lg px-3 text-sm font-medium text-accent hover:bg-accent-wash">
            Clear
          </button>
        )}
        <p aria-live="polite" className="text-sm text-muted">
          {skill && `${shownRoles.length} of ${roles.length} roles used ${skill}`}
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:items-start">
        <p className="rounded-xl bg-accent px-5 py-3.5 text-lg font-semibold text-on-accent lg:col-span-2">
          Select a job or degree to see its details <span className="lg:hidden">below</span><span className="hidden lg:inline">on the right</span>
        </p>
        <Card title="Career timeline" action={sql.timelineSql} intro={
          <span className="flex gap-4">
            <span className="flex items-center gap-1.5"><span aria-hidden className="size-2.5 rounded-sm bg-job" />Job</span>
            <span className="flex items-center gap-1.5"><span aria-hidden className="size-2.5 rounded-sm bg-degree" />Degree</span>
          </span>
        }>
          <div aria-hidden className="relative mb-1 h-5 text-xs tabular-nums text-muted">
            {ticks.map((t) => (
              <span key={t} className={`absolute ${t === first ? "" : at(t) > 95 ? "-translate-x-full" : "-translate-x-1/2"}`} style={{ left: `${at(t)}%` }}>{t}</span>
            ))}
          </div>
          <ul className="space-y-1">
            {shownRoles.map((r) => {
              const active = r.id === selected?.id;
              const end = Math.min(last, r.end_date ? toYear(r.end_date) : now);
              const start = r.start_date ? toYear(r.start_date) : end;
              return (
                <li key={r.id}>
                  <button type="button" aria-pressed={active} onClick={() => setRoleId(r.id)}
                    {...bind(r.id, <RoleTip role={r} today={today} />)}
                    className={`-mx-2 block w-[calc(100%+1rem)] cursor-pointer rounded-lg px-2 py-2 text-left ${active ? "bg-accent-wash" : "hover:bg-sunken"}`}>
                    <span className="flex flex-wrap items-baseline justify-between gap-x-4 text-sm">
                      <span className="font-medium">{r.title}<span className="sr-only">, {r.kind}, {r.organization}</span></span>
                      <span className="text-xs tabular-nums text-muted">{formatPeriod(r.start_date, r.end_date)}</span>
                    </span>
                    <span aria-hidden className="relative mt-1.5 block h-3">
                      {ticks.map((t) => <span key={t} className="absolute inset-y-0 w-px bg-line" style={{ left: `${at(t)}%` }} />)}
                      <span className={`absolute inset-y-0 ${fill[r.kind]} ${r.end_date ? "rounded" : "rounded-l"}`}
                        style={{ left: `${at(start)}%`, width: `max(6px, ${at(end) - at(start)}%)` }} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>
        {selected && (
          <section aria-labelledby="details-title" className="min-w-0 rounded-2xl border-2 border-accent bg-card p-5 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="mb-1 font-medium text-accent">Selected {selected.kind}</p>
                <h2 id="details-title" className="text-2xl font-semibold tracking-tight sm:text-3xl">{selected.title}</h2>
                <p className="mt-2 text-lg">{[selected.organization, selected.location].filter(Boolean).join(", ")}</p>
                <p className="text-muted">{formatPeriod(selected.start_date, selected.end_date)}</p>
              </div>
              {sql.achievementsSql}
            </div>
            <div className="mt-6 text-lg leading-relaxed">
              {selected.summary && <p>{selected.summary}</p>}
              {selected.achievements.length > 0 && (
                <ul className="list-disc space-y-3 pl-5 marker:text-accent">
                  {selected.achievements.map((a) => (
                    <li key={a.body}>
                      {a.body}
                      {a.url && <> (<a href={a.url} className="text-accent underline underline-offset-4">view it</a>)</>}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="mt-6"><SkillTags skills={selected.skills} /></div>
          </section>
        )}
      </div>

      <Card title="Projects" action={sql.projectsSql}>
        <ul className="grid gap-4 md:grid-cols-2">
          {shownProjects.map((p) => {
            const image = projectImages[p.name];
            return (
              <li key={p.name} className="overflow-hidden rounded-xl bg-sunken">
                {image && (
                  <a href={p.demo_url ?? p.repo_url ?? undefined} className="block border-b border-line -outline-offset-2">
                    <Image src={image.src} alt={`${p.name}: ${image.alt}`} unoptimized className="aspect-video w-full object-cover" />
                  </a>
                )}
                <div className="p-4">
                    <h3 className="font-medium">{p.name}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{p.description}</p>
                    <p className="mt-2 flex gap-5 text-sm font-medium text-accent">
                      {p.demo_url && <a href={p.demo_url} className="inline-flex items-center gap-1 hover:underline">Live demo<span className="sr-only"> of {p.name}</span><Icon name="external" className="size-4" /></a>}
                      {p.repo_url && <a href={p.repo_url} className="inline-flex items-center gap-1 hover:underline">Code<span className="sr-only"> for {p.name}</span><Icon name="external" className="size-4" /></a>}
                    </p>
                </div>
              </li>
            );
          })}
        </ul>
        {shownProjects.length === 0 && <p className="text-sm text-muted">No featured project is tagged with {skill}.</p>}
      </Card>

      <Card title="Years by skill" intro="Overlapping jobs count once. Select a skill to see the jobs and projects that used it." action={sql.skillsSql}>
        <ul className="-mx-2 gap-x-8 lg:columns-2">
          {charted.map((s) => {
            const active = s.name === skill;
            return (
              <li key={s.name} className="break-inside-avoid">
                <button type="button" aria-pressed={active} onClick={() => pickSkill(active ? "" : s.name)}
                  {...bind(s.name, <SkillTip skill={s} uses={skillUse.filter((u) => u.skill === s.name)} projects={projects.filter((p) => p.skills.includes(s.name))} />)}
                  className={`grid w-full cursor-pointer grid-cols-[8.5rem_minmax(0,1fr)] items-center gap-3 rounded-lg px-2 py-2 text-left text-sm sm:grid-cols-[10rem_minmax(0,1fr)] ${active ? "bg-accent-wash" : "hover:bg-sunken"}`}>
                  <span className={active ? "font-semibold" : ""}>{s.name}</span>
                  <span className="flex items-center gap-2 pr-10">
                    <span aria-hidden className={`h-3.5 shrink-0 rounded-r bg-job ${skill && !active ? "opacity-35" : ""}`}
                      style={{ width: `${(s.years / maxYears) * 100}%` }} />
                    <span className="tabular-nums text-muted">{s.years.toFixed(1)}<span className="sr-only"> years</span></span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </Card>
      {tooltip}
    </>
  );
}
