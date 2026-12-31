"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/icon";
import { stackNav } from "@/lib/stack-nav";

const sections = [
  { title: "Resume", links: [
    { href: "/", label: "Dashboard", icon: "dashboard" },
    { href: "/resume", label: "Full resume", icon: "resume" },
  ] },
  { title: "Stack", links: stackNav },
] as const;

const tabs = [
  { href: "/", label: "Dashboard", icon: "dashboard" },
  { href: "/resume", label: "Resume", icon: "resume" },
  { href: "/stack", label: "Stack", icon: "stack" },
] as const;

/** Two sidebar sections on wide screens, a bottom tab bar on phones. */
export function AppNav() {
  const pathname = usePathname();
  return (
    <>
      <nav aria-label="Main" className="no-print hidden space-y-6 lg:block">
        {sections.map((section) => (
          <div key={section.title}>
            <h2 id={`nav-${section.title}`} className="mb-1.5 px-3 text-xs font-semibold text-muted">{section.title}</h2>
            <ul aria-labelledby={`nav-${section.title}`} className="space-y-0.5">
              {section.links.map(({ href, label, icon }) => {
                const current = pathname === href;
                return (
                  <li key={href}>
                    <Link href={href} aria-current={current ? "page" : undefined}
                      className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${current ? "bg-accent-wash text-accent" : "text-muted hover:bg-sunken hover:text-ink"}`}>
                      <Icon name={icon} />
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <nav aria-label="Main" className="no-print fixed inset-x-0 bottom-0 z-10 border-t border-line bg-card pb-[env(safe-area-inset-bottom)] lg:hidden">
        <ul className="flex">
          {tabs.map(({ href, label, icon }) => {
            const active = href === "/stack" ? pathname.startsWith(href) : pathname === href;
            return (
              <li key={href} className="flex-1">
                <Link href={href} aria-current={pathname === href ? "page" : active ? "true" : undefined}
                  className={`flex flex-col items-center gap-1 py-2 text-xs font-medium ${active ? "text-accent" : "text-muted hover:text-ink"}`}>
                  <Icon name={icon} />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}

/** Links to each layer, for phones, where the sidebar is not shown. */
export function StackStrip() {
  const pathname = usePathname();
  return (
    <nav aria-label="Stack layers" className="no-print mb-5 lg:hidden">
      <ul className="flex flex-wrap gap-2">
        {stackNav.map(({ href, label }) => {
          const current = pathname === href;
          return (
            <li key={href}>
              <Link href={href} aria-current={current ? "page" : undefined}
                className={`inline-flex h-10 items-center rounded-lg border px-3 text-sm font-medium ${current ? "border-accent bg-accent-wash text-accent" : "border-line bg-card text-muted hover:text-ink"}`}>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
