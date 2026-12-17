import { describe, expect, it } from "vitest";
import {
  formatCompactNumber,
  formatCurrency,
  formatDate,
  formatFileSize,
  formatNumber,
  formatPercent,
  formatRelativeTime,
  toDate,
} from "./format.js";

describe("number formatting", () => {
  it("formats numbers for a locale", () => {
    expect(formatNumber(1234567.891, { locale: "en-US", maximumFractionDigits: 2 })).toBe(
      "1,234,567.89",
    );
    expect(formatNumber(1234567.891, { locale: "de-DE", maximumFractionDigits: 2 })).toBe(
      "1.234.567,89",
    );
  });

  it("formats currency, percentages and compact numbers", () => {
    expect(formatCurrency(1500, "USD", { locale: "en-US" })).toBe("$1,500.00");
    // Intl separates a currency code from the amount with a non-breaking space.
    expect(formatCurrency(1500, "ETB", { locale: "en-US" })).toBe("ETB\u00A01,500.00");
    expect(formatPercent(0.256, { locale: "en-US" })).toBe("26%");
    expect(formatCompactNumber(12_400, { locale: "en-US" })).toBe("12.4K");
  });

  it("formats file sizes with the largest fitting unit", () => {
    expect(formatFileSize(512, { locale: "en-US" })).toBe("512 bytes");
    expect(formatFileSize(2_411_724, { locale: "en-US" })).toBe("2.3 MB");
    expect(formatFileSize(5 * 1024 * 1024, { locale: "en-US" })).toBe("5 MB");
    expect(formatFileSize(1536, { locale: "en-US" })).toBe("1.5 kB");
    expect(formatFileSize(-1)).toBe("—");
  });

  it("returns the fallback for values that are not finite", () => {
    expect(formatNumber(Number.NaN)).toBe("—");
    expect(formatCurrency(Number.POSITIVE_INFINITY, "USD", { fallback: "n/a" })).toBe("n/a");
  });
});

describe("date formatting", () => {
  const date = new Date(Date.UTC(2026, 2, 4, 15, 30));

  it("uses a medium date style by default", () => {
    expect(formatDate(date, { locale: "en-US", timeZone: "UTC" })).toBe("Mar 4, 2026");
  });

  it("respects explicit date-time fields instead of the default style", () => {
    expect(
      formatDate(date, { locale: "en-US", timeZone: "UTC", month: "long", year: "numeric" }),
    ).toBe("March 2026");
  });

  it("accepts timestamps and ISO strings and rejects invalid input", () => {
    expect(formatDate(date.getTime(), { locale: "en-US", timeZone: "UTC" })).toBe("Mar 4, 2026");
    expect(formatDate("2026-03-04T15:30:00Z", { locale: "en-US", timeZone: "UTC" })).toBe(
      "Mar 4, 2026",
    );
    expect(formatDate("not a date")).toBe("—");
    expect(toDate("not a date")).toBeNull();
  });

  it("supports the Ethiopian calendar through Intl", () => {
    const ethiopic = formatDate(date, {
      locale: "en-US",
      calendar: "ethiopic",
      timeZone: "UTC",
      year: "numeric",
    });
    // 4 March 2026 (Gregorian) falls in year 2018 of the Ethiopian calendar.
    expect(ethiopic).toContain("2018");
  });
});

describe("relative time formatting", () => {
  const now = new Date(Date.UTC(2026, 0, 15, 12, 0, 0));

  it.each([
    [new Date(now.getTime() - 30 * 1000), "30 seconds ago"],
    [new Date(now.getTime() - 5 * 60 * 1000), "5 minutes ago"],
    [new Date(now.getTime() + 3 * 60 * 60 * 1000), "in 3 hours"],
    [new Date(now.getTime() - 24 * 60 * 60 * 1000), "yesterday"],
    [new Date(now.getTime() + 2 * 7 * 24 * 60 * 60 * 1000), "in 2 weeks"],
    [new Date(Date.UTC(2025, 6, 15)), "6 months ago"],
    [new Date(Date.UTC(2023, 0, 15)), "3 years ago"],
  ])("formats %s relative to now", (value, expected) => {
    expect(formatRelativeTime(value, { now, locale: "en-US" })).toBe(expected);
  });

  it("can always use numeric output", () => {
    expect(
      formatRelativeTime(new Date(now.getTime() - 24 * 60 * 60 * 1000), {
        now,
        locale: "en-US",
        numeric: "always",
      }),
    ).toBe("1 day ago");
  });
});
