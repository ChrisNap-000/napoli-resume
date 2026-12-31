// After `next build`: start the site with a database that cannot be reached and
// check that the resume still loads, even after a failed rebuild of the page.
import { spawn } from "node:child_process";
import { readFile } from "node:fs/promises";

const port = process.env.SMOKE_PORT ?? "3217";
const base = `http://127.0.0.1:${port}`;
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", port], {
  env: { ...process.env, DATABASE_URL: "postgres://nobody:none@127.0.0.1:1/none" },
  stdio: ["ignore", "ignore", "pipe"],
});
let log = "";
server.stderr.on("data", (d) => (log += d));

const get = (path, headers) => fetch(base + path, { headers, signal: AbortSignal.timeout(15_000) });
const check = (ok, what) => {
  console.log(`${ok ? "ok  " : "FAIL"} ${what}`);
  if (!ok) process.exitCode = 1;
};

try {
  for (let i = 0; ; i++) {
    try { await get("/"); break; } catch (error) {
      if (i > 60 || server.exitCode !== null) throw error;
      await new Promise((r) => setTimeout(r, 250));
    }
  }
  for (const path of ["/", "/resume", "/stack", "/stack/database", "/stack/ai", "/Napoli_Resume_2026.pdf", "/opengraph-image", "/robots.txt", "/sitemap.xml"]) {
    check((await get(path)).status === 200, `${path} loads`);
  }
  const { preview } = JSON.parse(await readFile(".next/prerender-manifest.json", "utf8"));
  const rebuild = await get("/", { "x-prerender-revalidate": preview.previewModeId });
  check(rebuild.status >= 500, `forced rebuild fails, as intended (${rebuild.status})`);
  const after = await get("/");
  check(after.status === 200 && (await after.text()).includes("Career timeline"), "/ still loads after the failed rebuild");
  check((await get("/api/search?q=sql")).status === 503, "search reports that it is unavailable");
  check((await get("/api/search?q=")).status === 400, "empty search is refused");
  check((await get(`/api/search?q=${"a".repeat(101)}`)).status === 400, "overlong search is refused");
} catch (error) {
  console.error(error, log);
  process.exitCode = 1;
} finally {
  server.kill();
}
