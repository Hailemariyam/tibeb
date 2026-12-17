/**
 * Locale-aware formatting built on the platform `Intl` APIs.
 *
 * Every function accepts an optional `locale` (defaults to the runtime locale) and returns
 * `fallback` (default "—") for values that cannot be formatted, so a bad record never
 * crashes a page.
 */

export type Locale = string | readonly string[];

export type DateInput = Date | number | string;

interface BaseFormatOptions {
  locale?: Locale;
  /** Returned when the value cannot be formatted. Defaults to "—". */
  fallback?: string;
}

const DEFAULT_FALLBACK = "—";

const cache = new Map<string, Intl.NumberFormat | Intl.DateTimeFormat | Intl.RelativeTimeFormat>();

function cached<T extends Intl.NumberFormat | Intl.DateTimeFormat | Intl.RelativeTimeFormat>(
  kind: string,
  locale: Locale | undefined,
  options: object,
  create: (locales: string[] | undefined) => T,
): T {
  const key = `${kind}|${JSON.stringify(locale ?? null)}|${JSON.stringify(options)}`;
  let formatter = cache.get(key) as T | undefined;
  if (!formatter) {
    formatter = create(locale === undefined ? undefined : [locale].flat());
    cache.set(key, formatter);
  }
  return formatter;
}

export type FormatNumberOptions = BaseFormatOptions & Intl.NumberFormatOptions;

/** Format a number for display, e.g. `formatNumber(1234.5)` → "1,234.5" in en-US. */
export function formatNumber(value: number, options: FormatNumberOptions = {}): string {
  const { locale, fallback = DEFAULT_FALLBACK, ...intl } = options;
  if (!Number.isFinite(value)) return fallback;
  return cached("number", locale, intl, (l) => new Intl.NumberFormat(l, intl)).format(value);
}

/**
 * Format an amount of money. `currency` is an ISO 4217 code such as "USD" or "ETB".
 *
 * @example formatCurrency(1500, "ETB", { locale: "am-ET" })
 */
export function formatCurrency(
  value: number,
  currency: string,
  options: FormatNumberOptions = {},
): string {
  return formatNumber(value, { style: "currency", currency, ...options });
}

/** Format a ratio as a percentage: `formatPercent(0.256)` → "26%". */
export function formatPercent(value: number, options: FormatNumberOptions = {}): string {
  return formatNumber(value, { style: "percent", maximumFractionDigits: 0, ...options });
}

/** Format a number in compact notation: `formatCompactNumber(12_400)` → "12K". */
export function formatCompactNumber(value: number, options: FormatNumberOptions = {}): string {
  return formatNumber(value, { notation: "compact", maximumFractionDigits: 1, ...options });
}

const FILE_SIZE_UNITS = ["byte", "kilobyte", "megabyte", "gigabyte", "terabyte"] as const;

/**
 * Format a number of bytes with the largest unit that keeps it above 1, e.g. `formatFileSize(
 * 2_411_724)` → "2.3 MB". Uses 1024 bytes per kilobyte, as upload limits usually do.
 */
export function formatFileSize(bytes: number, options: FormatNumberOptions = {}): string {
  if (!Number.isFinite(bytes) || bytes < 0) return options.fallback ?? DEFAULT_FALLBACK;
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < FILE_SIZE_UNITS.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return formatNumber(value, {
    style: "unit",
    unit: FILE_SIZE_UNITS[unit],
    // "512 bytes" reads better than the short form "512 byte"; larger units use "kB", "MB".
    unitDisplay: unit === 0 ? "long" : "short",
    maximumFractionDigits: unit === 0 ? 0 : 1,
    ...options,
  });
}

/** Convert a date-like value to a valid `Date`, or `null` when it is not a valid date. */
export function toDate(value: DateInput): Date | null {
  const date = value instanceof Date ? new Date(value.getTime()) : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export type FormatDateOptions = BaseFormatOptions & Intl.DateTimeFormatOptions;

/**
 * Format a date. Defaults to a medium date style, e.g. "Mar 4, 2026" in en-US.
 * Pass `calendar: "ethiopic"` with an Amharic locale for Ethiopian calendar dates.
 */
export function formatDate(value: DateInput, options: FormatDateOptions = {}): string {
  const { locale, fallback = DEFAULT_FALLBACK, ...intl } = options;
  const date = toDate(value);
  if (!date) return fallback;
  const resolved: Intl.DateTimeFormatOptions = hasDateTimeFields(intl)
    ? intl
    : { dateStyle: "medium", ...intl };
  return cached("date", locale, resolved, (l) => new Intl.DateTimeFormat(l, resolved)).format(date);
}

function hasDateTimeFields(options: Intl.DateTimeFormatOptions): boolean {
  return (
    options.dateStyle !== undefined ||
    options.timeStyle !== undefined ||
    options.year !== undefined ||
    options.month !== undefined ||
    options.day !== undefined ||
    options.weekday !== undefined ||
    options.hour !== undefined ||
    options.minute !== undefined ||
    options.second !== undefined
  );
}

export interface FormatRelativeTimeOptions extends BaseFormatOptions {
  /** The reference point. Defaults to the current time. */
  now?: DateInput;
  /** `auto` produces "yesterday" instead of "1 day ago". Defaults to `auto`. */
  numeric?: Intl.RelativeTimeFormatNumeric;
  style?: Intl.RelativeTimeFormatStyle;
}

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;
const MONTH = 30.4375 * DAY;
const YEAR = 365.25 * DAY;

const RELATIVE_UNITS: ReadonlyArray<[Intl.RelativeTimeFormatUnit, number, number]> = [
  // unit, size in ms, use while |diff| is below this many ms
  ["second", SECOND, MINUTE],
  ["minute", MINUTE, HOUR],
  ["hour", HOUR, DAY],
  ["day", DAY, WEEK],
  ["week", WEEK, MONTH],
  ["month", MONTH, YEAR],
  ["year", YEAR, Number.POSITIVE_INFINITY],
];

/** Describe a date relative to now: "3 hours ago", "in 2 days", "yesterday". */
export function formatRelativeTime(
  value: DateInput,
  options: FormatRelativeTimeOptions = {},
): string {
  const {
    locale,
    fallback = DEFAULT_FALLBACK,
    now = Date.now(),
    numeric = "auto",
    style,
  } = options;
  const date = toDate(value);
  const reference = toDate(now);
  if (!date || !reference) return fallback;

  const diff = date.getTime() - reference.getTime();
  const abs = Math.abs(diff);
  const [unit, size] =
    RELATIVE_UNITS.find(([, , limit]) => abs < limit) ?? RELATIVE_UNITS[RELATIVE_UNITS.length - 1]!;
  const amount = Math.round(diff / size);
  const intl: Intl.RelativeTimeFormatOptions = style ? { numeric, style } : { numeric };
  return cached("relative", locale, intl, (l) => new Intl.RelativeTimeFormat(l, intl)).format(
    amount === 0 ? 0 : amount,
    unit,
  );
}
