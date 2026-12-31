import { describe, expect, it } from "vitest";
import { formatDuration, formatPeriod, toYear } from "@/lib/dates";
import { createRateLimiter } from "@/lib/rate-limit";
import { normalizeQuery } from "@/lib/search-input";

describe("dates", () => {
  it("shows the last month worked, not the exclusive end date", () => {
    expect(formatPeriod("2020-06-01", "2023-06-01")).toBe("Jun 2020 – May 2023");
    expect(formatPeriod("2023-03-01", null)).toBe("Mar 2023 – Present");
    expect(formatPeriod(null, "2024-06-01")).toBe("May 2024");
  });
  it("counts whole months", () => {
    expect(formatDuration("2020-08-01", "2024-06-01")).toBe("3 yr 10 mo");
    expect(formatDuration("2025-04-01", "2026-12-31")).toBe("1 yr 8 mo");
    expect(formatDuration("2024-05-01", "2025-05-01")).toBe("1 yr");
    expect(formatDuration("2024-05-15", "2024-06-01")).toBe("Under a month");
  });
  it("places dates on the axis", () => {
    expect(toYear("2023-01-01")).toBe(2023);
    expect(toYear("2023-07-02")).toBeCloseTo(2023.5, 2);
  });
});

it("limits each visitor separately and resets", () => {
  const allow = createRateLimiter(2, 1000);
  expect([allow("a", 0), allow("a", 1), allow("a", 2), allow("b", 2), allow("a", 1000)]).toEqual([true, true, false, true, true]);
});

it("normalizes search text", () => {
  expect(normalizeQuery("  Data \n  Model\0ing ")).toBe("data modeling");
});
