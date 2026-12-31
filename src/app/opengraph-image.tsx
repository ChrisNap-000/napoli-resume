import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { run } from "@/db/client";
import { highlights as highlightsQuery, profile as profileQuery } from "@/db/queries";

// The picture shown when the site is shared on LinkedIn, in chat and so on. Made at build time.
export const alt = "Christopher Napoli, interactive resume";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

export default async function PreviewImage() {
  const [[profile], highlights, photo] = await Promise.all([
    run(profileQuery),
    run(highlightsQuery),
    readFile(join(process.cwd(), "src/images/headshot-preview.jpg"), "base64"),
  ]);
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#ffffff", color: "#12161d" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 48 }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- next/image does not work inside ImageResponse */}
        <img src={`data:image/jpeg;base64,${photo}`} alt="" width={220} height={220} style={{ borderRadius: 40 }} />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 76, letterSpacing: -2 }}>{profile.full_name}</div>
          <div style={{ fontSize: 38, color: "#1a62bd" }}>{profile.headline}</div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 40, borderTop: "2px solid #dfe4ec", paddingTop: 40 }}>
        {highlights.map((h) => (
          <div key={h.label} style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            <div style={{ fontSize: 80, color: "#1a62bd" }}>{h.value}</div>
            <div style={{ fontSize: 27, color: "#4d5766" }}>{h.label}</div>
          </div>
        ))}
      </div>
    </div>,
    size,
  );
}
