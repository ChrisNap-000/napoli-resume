/** The stack pages, in sidebar order. Kept apart from stack.ts so the browser gets only the links. */
export const stackNav = [
  { href: "/stack", label: "Overview", icon: "stack" },
  { href: "/stack/interface", label: "Interface", icon: "interface" },
  { href: "/stack/application", label: "Application", icon: "code" },
  { href: "/stack/database", label: "Database", icon: "database" },
  { href: "/stack/hosting", label: "Hosting", icon: "hosting" },
  { href: "/stack/testing", label: "Testing", icon: "testing" },
  { href: "/stack/ai", label: "AI", icon: "ai" },
] as const;
