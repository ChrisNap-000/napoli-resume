export const MAX_QUERY_LENGTH = 100;

/** Same words, same string: lets the CDN reuse answers. */
export const normalizeQuery = (raw: string) =>
  raw.replaceAll("\0", "").trim().replace(/\s+/g, " ").toLowerCase();
