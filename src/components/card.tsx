export function Card({ title, eyebrow, intro, action, className = "", children }: {
  title: string;
  eyebrow?: string;
  intro?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={`min-w-0 rounded-2xl border border-line bg-card p-5 sm:p-6 ${className}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          {eyebrow && <p className="mb-1 text-sm font-medium text-accent">{eyebrow}</p>}
          <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
          {intro && <div className="mt-0.5 max-w-[65ch] text-sm text-muted">{intro}</div>}
        </div>
        {action}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export function SkillTags({ skills }: { skills: string[] }) {
  if (skills.length === 0) return null;
  return (
    <ul aria-label="Skills" className="mt-3 flex flex-wrap gap-1.5">
      {skills.map((s) => <li key={s} className="rounded-md bg-sunken px-2 py-0.5 text-xs text-muted">{s}</li>)}
    </ul>
  );
}
