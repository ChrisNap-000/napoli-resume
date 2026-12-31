import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="rounded-2xl border border-line bg-card p-8 sm:p-12">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Page not found</h1>
      <p className="mt-2 max-w-[60ch] text-muted">There is nothing at this address. The dashboard has everything on one page.</p>
      <Link href="/" className="mt-6 inline-flex h-10 items-center rounded-lg bg-accent px-4 text-sm font-medium text-on-accent hover:opacity-90">
        Go to the dashboard
      </Link>
    </div>
  );
}
