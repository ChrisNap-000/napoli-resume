import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";
import { stackNav } from "@/lib/stack-nav";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/resume", ...stackNav.map((l) => l.href)].map((path) => ({ url: new URL(path, siteUrl).href }));
}
