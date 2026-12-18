import { formatCurrency, formatNumber } from "@tibeb-ui/utils";

/** The locale the template formats numbers and dates in. Change it in one place. */
export const LOCALE = "en-US";
export const CURRENCY = "ETB";

/** "ETB 18,500", whole birr: prices in the atelier never use cents. */
export function money(value: number): string {
  return formatCurrency(value, CURRENCY, { locale: LOCALE, maximumFractionDigits: 0 });
}

/** "ETB 1.2M", for KPI tiles and chart axes. */
export function moneyCompact(value: number): string {
  return formatCurrency(value, CURRENCY, {
    locale: LOCALE,
    notation: "compact",
    maximumFractionDigits: 1,
  });
}

export function count(value: number): string {
  return formatNumber(value, { locale: LOCALE });
}

/** "12.5%" from 0.125. */
export function percent(value: number, digits = 1): string {
  return new Intl.NumberFormat(LOCALE, {
    style: "percent",
    maximumFractionDigits: digits,
  }).format(value);
}

const dateFormat = new Intl.DateTimeFormat(LOCALE, {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "Africa/Addis_Ababa",
});
const dateTimeFormat = new Intl.DateTimeFormat(LOCALE, {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Africa/Addis_Ababa",
});
const dayFormat = new Intl.DateTimeFormat(LOCALE, {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

/** "Dec 14, 2026" in Addis Ababa time. */
export function date(value: string | Date): string {
  return dateFormat.format(new Date(value));
}

/** "Dec 14, 3:30 PM" in Addis Ababa time. */
export function dateTime(value: string | Date): string {
  return dateTimeFormat.format(new Date(value));
}

/** "Dec 14" for an ISO day such as "2026-12-14", for chart axes. */
export function day(value: unknown): string {
  return dayFormat.format(new Date(`${String(value)}T00:00:00Z`));
}

const relative = new Intl.RelativeTimeFormat(LOCALE, { numeric: "auto" });

/** "6 minutes ago", "yesterday", "3 weeks ago". */
export function timeAgo(value: string | Date, now = new Date()): string {
  const seconds = (new Date(value).getTime() - now.getTime()) / 1000;
  const steps: Array<[Intl.RelativeTimeFormatUnit, number]> = [
    ["year", 31_536_000],
    ["month", 2_592_000],
    ["week", 604_800],
    ["day", 86_400],
    ["hour", 3_600],
    ["minute", 60],
  ];
  for (const [unit, size] of steps) {
    if (Math.abs(seconds) >= size) return relative.format(Math.round(seconds / size), unit);
  }
  return "just now";
}

/** "Good morning", "Good afternoon" or "Good evening" in Addis Ababa. */
export function greeting(now = new Date()): string {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", {
      hour: "numeric",
      hour12: false,
      timeZone: "Africa/Addis_Ababa",
    }).format(now),
  );
  return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
}
