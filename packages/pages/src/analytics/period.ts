/** A run of calendar days, both ends included, as local dates at midnight. */
export interface DateRange {
  from: Date;
  to: Date;
}

/** What the figures are compared with. */
export type ComparisonMode = "previous" | "year" | "none";

/** The period an analytics page shows, and what it is compared with. */
export interface AnalyticsPeriod {
  /** The chosen preset's `value`, or "custom" for a range picked in the calendar. */
  preset: string;
  range: DateRange;
  comparison: ComparisonMode;
}

export interface PeriodPreset {
  value: string;
  /** Short text on the button, such as "30D". */
  label: string;
  /** The full name when `label` is short: "Last 30 days". */
  ariaLabel?: string;
  /** The days it covers, counted back from `today` (included). */
  range: (today: Date) => DateRange;
}

const DAY = 86_400_000;

/** The same calendar day at local midnight. */
export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** `days` calendar days later (or earlier when negative), at local midnight. */
export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/** The same day `months` months later; the 31st becomes the month's last day when needed. */
export function addMonths(date: Date, months: number): Date {
  const target = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  return new Date(target.getFullYear(), target.getMonth(), Math.min(date.getDate(), lastDay));
}

/** The last `days` days, ending with `today`. */
export function lastDays(today: Date, days: number): DateRange {
  const to = startOfDay(today);
  return { from: addDays(to, -(days - 1)), to };
}

/** The last `months` months, ending with `today`: 12 months to Dec 16, 2026 start on Dec 17, 2025. */
export function lastMonths(today: Date, months: number): DateRange {
  const to = startOfDay(today);
  return { from: addDays(addMonths(to, -months), 1), to };
}

/** How many calendar days a range covers, both ends included. Daylight saving safe. */
export function daysInRange(range: DateRange): number {
  return Math.round((startOfDay(range.to).getTime() - startOfDay(range.from).getTime()) / DAY) + 1;
}

/** Each day of the range, oldest first. */
export function eachDay(range: DateRange): Date[] {
  const count = daysInRange(range);
  return Array.from({ length: Math.max(count, 0) }, (_, index) => addDays(range.from, index));
}

/** A local date as an ISO day, "2026-12-16", for API parameters and keys. */
export function isoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${String(date.getFullYear())}-${month}-${day}`;
}

/**
 * The range a period is compared with: the same number of days just before it, or the same
 * dates a year earlier. `null` when the period is not compared.
 */
export function comparisonRange(period: Pick<AnalyticsPeriod, "range" | "comparison">) {
  const { range, comparison } = period;
  if (comparison === "none") return null;
  if (comparison === "year") {
    return { from: addMonths(range.from, -12), to: addMonths(range.to, -12) };
  }
  const days = daysInRange(range);
  return { from: addDays(range.from, -days), to: addDays(range.from, -1) };
}

/** 7, 30 and 90 days, and 12 months. Pass your own list to translate or change them. */
export const defaultPeriodPresets: readonly PeriodPreset[] = [
  { value: "7d", label: "7D", ariaLabel: "Last 7 days", range: (today) => lastDays(today, 7) },
  { value: "30d", label: "30D", ariaLabel: "Last 30 days", range: (today) => lastDays(today, 30) },
  { value: "90d", label: "90D", ariaLabel: "Last 90 days", range: (today) => lastDays(today, 90) },
  {
    value: "12m",
    label: "12M",
    ariaLabel: "Last 12 months",
    range: (today) => lastMonths(today, 12),
  },
];

/**
 * A period from one of the presets. Falls back to the first preset when `preset` is unknown.
 *
 * @example
 * const [period, setPeriod] = useState(() => createPeriod("30d", new Date()));
 */
export function createPeriod(
  preset: string,
  today: Date,
  comparison: ComparisonMode = "previous",
  presets: readonly PeriodPreset[] = defaultPeriodPresets,
): AnalyticsPeriod {
  const match = presets.find((entry) => entry.value === preset) ?? presets[0];
  if (!match) return { preset: "custom", range: lastDays(today, 30), comparison };
  return { preset: match.value, range: match.range(startOfDay(today)), comparison };
}

/** "Nov 17 – Dec 16, 2026" in the locale's range style. */
export function formatRange(range: DateRange, locale?: string): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).formatRange(range.from, range.to);
}
