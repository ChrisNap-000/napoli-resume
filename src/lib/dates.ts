const month = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

/** '2026-08-01' -> 'Aug 2026' */
export const formatMonth = (date: string) => month.format(new Date(`${date}T00:00:00Z`));

/** end_date is the first day not worked, so the last month shown is the one before it. */
export function formatPeriod(start: string | null, end: string | null): string {
  const from = start && month.format(new Date(`${start}T00:00:00Z`));
  if (!end) return from ? `${from} – Present` : "Present";
  const lastDay = new Date(`${end}T00:00:00Z`);
  lastDay.setUTCDate(lastDay.getUTCDate() - 1);
  const to = month.format(lastDay);
  return !from || from === to ? to : `${from} – ${to}`;
}

/** Whole months between two dates, as '1 yr 8 mo'. */
export function formatDuration(start: string, end: string): string {
  const [y1, m1, d1] = start.split("-").map(Number);
  const [y2, m2, d2] = end.split("-").map(Number);
  const months = Math.max(0, (y2 - y1) * 12 + m2 - m1 - (d2 < d1 ? 1 : 0));
  if (months === 0) return "Under a month";
  const parts = [months >= 12 && `${Math.floor(months / 12)} yr`, months % 12 > 0 && `${months % 12} mo`];
  return parts.filter(Boolean).join(" ");
}

/** '2023-07-01' -> about 2023.5 */
export function toYear(date: string): number {
  const d = new Date(`${date}T00:00:00Z`);
  const y = d.getUTCFullYear();
  const start = Date.UTC(y, 0, 1);
  return y + (d.getTime() - start) / (Date.UTC(y + 1, 0, 1) - start);
}
