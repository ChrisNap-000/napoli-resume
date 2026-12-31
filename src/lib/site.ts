const onVercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;

/** The public address, for link previews and search engines. */
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || (onVercel ? `https://${onVercel}` : "http://localhost:3000");
