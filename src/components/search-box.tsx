"use client";

import { useRef, useState } from "react";
import { ShowSql } from "@/components/show-sql";
import { search, type SearchResult } from "@/db/queries";
import { MAX_QUERY_LENGTH, normalizeQuery } from "@/lib/search-input";

type State =
  | { status: "idle" | "loading" }
  | { status: "error"; message: string }
  | { status: "done"; q: string; results: SearchResult[] };

export function SearchBox() {
  const [state, setState] = useState<State>({ status: "idle" });
  const latest = useRef(0);
  const form = useRef<HTMLFormElement>(null);

  async function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const q = normalizeQuery(String(new FormData(event.currentTarget).get("q") ?? ""));
    if (!q) return;
    const id = ++latest.current;
    setState({ status: "loading" });
    let next: State;
    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
      const body = await response.json();
      next = response.ok
        ? { status: "done", q, results: body.results }
        : { status: "error", message: body.error };
    } catch {
      next = { status: "error", message: "Search could not be reached. Check your connection and try again." };
    }
    if (id === latest.current) setState(next); // ignore answers to older searches
  }

  function clear() {
    latest.current++;
    setState({ status: "idle" });
    form.current?.reset();
    form.current?.querySelector("input")?.focus();
  }

  return (
    <div>
      <form ref={form} onSubmit={submit} role="search" className="flex gap-2">
        <label htmlFor="q" className="sr-only">Search my experience</label>
        <input id="q" name="q" type="search" required maxLength={MAX_QUERY_LENGTH} placeholder="Search my experience"
          className="h-11 min-w-0 flex-1 rounded-lg border border-line bg-card px-3.5 text-base placeholder:text-muted" />
        <button className="h-11 cursor-pointer rounded-lg bg-accent px-5 font-medium text-on-accent">Search</button>
      </form>
      <div className={state.status === "idle" ? "" : "mt-3 rounded-2xl border border-line bg-card p-5"}>
      <div aria-live="polite">
        {state.status === "loading" && <p className="text-muted">Searching…</p>}
        {state.status === "error" && <p>{state.message}</p>}
        {state.status === "done" && (
          <>
            <div className="flex items-start justify-between gap-4">
            <p className="text-muted">
              {state.results.length === 0 ? `Nothing matches “${state.q}”. Try a single word.`
                : `${state.results.length} ${state.results.length === 1 ? "match" : "matches"} for “${state.q}”`}
            </p>
            <button type="button" onClick={clear} className="cursor-pointer text-sm font-medium text-accent hover:underline">Clear<span className="sr-only"> search</span></button>
            </div>
            {state.results.length > 0 && (
            <ul tabIndex={0} aria-label="Search results" className="mt-2 mb-4 max-h-96 overflow-y-auto">
              {state.results.map((r, i) => (
                <li key={i} className="border-b border-line py-3 last:border-0">
                  <p className="text-xs font-medium text-accent">{r.kind}</p>
                  <p>{r.body}</p>
                  <p className="text-sm text-muted">{r.source}</p>
                </li>
              ))}
            </ul>
            )}
          </>
        )}
      </div>
      {state.status === "done" && (
        <ShowSql query={search} rows={state.results} params={[state.q]}
          note="Your text is sent as the parameter $1. It is never joined into the SQL." />
      )}
      </div>
    </div>
  );
}
