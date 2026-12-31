import type { NextRequest } from "next/server";
import { run } from "@/db/client";
import { search } from "@/db/queries";
import { createRateLimiter } from "@/lib/rate-limit";
import { MAX_QUERY_LENGTH, normalizeQuery } from "@/lib/search-input";

const allow = createRateLimiter(20, 60_000);

const fail = (status: number, error: string) =>
  Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });

export async function GET(request: NextRequest) {
  const q = normalizeQuery(request.nextUrl.searchParams.get("q") ?? "");
  if (!q) return fail(400, "Type something to search for.");
  if (q.length > MAX_QUERY_LENGTH) return fail(400, `Keep it under ${MAX_QUERY_LENGTH} characters.`);

  // Vercel sets x-forwarded-for itself, so visitors cannot fake it there.
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  if (!allow(ip)) return fail(429, "Too many searches. Try again in a minute.");

  try {
    const results = await run(search, [q]);
    // Repeat searches are answered by the CDN and use no database time.
    return Response.json({ results }, { headers: { "Cache-Control": "public, s-maxage=86400" } });
  } catch (error) {
    console.error("Search failed:", error);
    return fail(503, "Search is unavailable right now. The rest of the resume still works.");
  }
}
