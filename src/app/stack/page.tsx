import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/card";
import { Icon } from "@/components/icon";
import { Notes } from "@/components/stack-parts";
import { REPO, layers } from "@/lib/stack";

export const metadata: Metadata = { title: "Stack" };

const flows = [
  { title: "Opening a page",
    intro: "Pages are built ahead of time, so most visits never touch the database.",
    steps: [
      { name: "Neon Postgres", body: "Holds every job, skill and project as rows" },
      { name: "SQL", body: "Plain queries, run as a read-only user" },
      { name: "Next.js", body: "Turns the rows into finished pages about once a day" },
      { name: "Vercel", body: "Keeps the pages in a cache close to visitors" },
      { name: "Your browser", body: "Loads the page, then filters without asking the server" },
    ] },
  { title: "Searching",
    intro: "Search is the one feature that runs a query while you wait.",
    steps: [
      { name: "Your browser", body: "Sends the words you typed" },
      { name: "Search endpoint", body: "Checks the length and limits how often you can ask" },
      { name: "Neon Postgres", body: "Ranks matches with full-text search" },
      { name: "Vercel", body: "Remembers the answer for a day, for the next person who asks" },
    ] },
];

const leftOut = [
  { title: "No chart library", body: "The charts are plain HTML and CSS. They are simple bars, so a library would only slow the page down." },
  { title: "No ORM", body: "An ORM generates SQL and hides it. This site is meant to show the SQL, so the queries stay in plain sight." },
  { title: "No logins", body: "Everything here is public and read-only, so there are no accounts or passwords to protect." },
  { title: "No admin screen", body: "The resume changes a few times a year. Editing one SQL file is enough, and Git keeps the history." },
];

export default function StackPage() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">How this site is built</h1>
        <p className="mt-1 max-w-[65ch] text-muted">
          Every tool behind this resume, what it does and why it is here. The code is in the{" "}
          <a className="text-accent underline underline-offset-4" href={REPO}>public repo</a>.
        </p>
      </div>

      {flows.map((flow) => (
        <Card key={flow.title} title={flow.title} intro={flow.intro}>
          <ol className="flex flex-col xl:flex-row">
            {flow.steps.map((step, i) => (
              <li key={step.name} className="flex flex-col xl:flex-1 xl:flex-row">
                {i > 0 && <Icon name="arrow" className="mx-auto my-1.5 size-5 rotate-90 text-muted xl:mx-1.5 xl:my-auto xl:rotate-0" />}
                <div className="flex-1 rounded-xl bg-sunken p-4">
                  <p className="font-medium">{step.name}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </Card>
      ))}

      <Card title="The layers" intro="Select one to see its tools and how it works.">
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {layers.map((layer) => (
            <li key={layer.slug}>
              <Link href={`/stack/${layer.slug}`} className="block h-full rounded-xl bg-sunken p-4 hover:bg-accent-wash">
                <span className="flex items-center justify-between gap-3 font-medium text-accent">{layer.title}<Icon name="arrow" className="size-4" /></span>
                <span className="mt-1 block text-sm leading-relaxed">{layer.summary}</span>
                <span className="mt-2 block text-sm text-muted">{layer.tools.map((t) => t.title).join(", ")}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="What I left out, and why"><Notes notes={leftOut} /></Card>
    </div>
  );
}
