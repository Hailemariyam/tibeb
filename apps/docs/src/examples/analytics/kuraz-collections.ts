// Sample data for the Kuraz collections analytics example: a deterministic stand-in for an API,
// so every period gives the same figures and comparisons line up.
import {
  comparisonRange,
  daysInRange,
  eachDay,
  isoDate,
  startOfDay,
  type AnalyticsInsight,
  type AnalyticsPeriod,
  type BreakdownItem,
  type DateRange,
} from "@tibeb-ui/pages";

/** The docs pin "today", so screenshots and tests see the same numbers. */
export const TODAY = new Date(2026, 11, 16);
/** The sample history starts two years earlier. */
export const DATA_START = new Date(2024, 11, 17);

export const paymentMethods = ["Mobile money", "Bank transfer", "Card", "Cash"] as const;
export type PaymentMethod = (typeof paymentMethods)[number];

const cities = [
  { city: "Addis Ababa", weight: 0.46, trend: -0.04 },
  { city: "Hawassa", weight: 0.13, trend: 0.22 },
  { city: "Bahir Dar", weight: 0.11, trend: 0.08 },
  { city: "Adama", weight: 0.1, trend: 0.05 },
  { city: "Dire Dawa", weight: 0.08, trend: -0.02 },
  { city: "Mekelle", weight: 0.06, trend: 0.12 },
  { city: "Gondar", weight: 0.04, trend: 0.02 },
  { city: "Jimma", weight: 0.02, trend: 0.3 },
] as const;

const customers = [
  { name: "Selam Coffee Export", weight: 0.18, trend: 0.1, days: 9 },
  { name: "Abay Textiles", weight: 0.13, trend: -0.06, days: 21 },
  { name: "Tana Freight", weight: 0.11, trend: 0.04, days: 14 },
  { name: "Entoto Builders", weight: 0.09, trend: 0.18, days: 31 },
  { name: "Lalibela Tours", weight: 0.08, trend: 0.26, days: 7 },
  { name: "Sheba Pharmacy", weight: 0.07, trend: 0.02, days: 12 },
  { name: "Harar Spice House", weight: 0.06, trend: -0.1, days: 18 },
  { name: "Simien Outdoor", weight: 0.05, trend: 0.14, days: 10 },
] as const;

const DAY = 86_400_000;
const BASE = Math.round(Date.UTC(2024, 11, 17) / DAY);
const weekdayFactor = [0.35, 1.05, 1.1, 1.08, 1.12, 1.15, 0.6];

/** A repeatable value between 0 and 1 for a day and a stream. */
function noise(day: number, salt: number): number {
  const x = Math.sin(day * 12.9898 + salt * 78.233) * 43_758.5453;
  return x - Math.floor(x);
}

function dayNumber(date: Date): number {
  return Math.round(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY) - BASE;
}

interface Day {
  date: Date;
  invoices: number;
  collected: number;
  /** Sum of days-to-pay over paid invoices, for a weighted average. */
  payDays: number;
  overdue: number;
  methods: Record<PaymentMethod, number>;
  /** Years since the sample starts, for slow shifts in the mix. */
  age: number;
}

function day(date: Date): Day {
  const n = dayNumber(date);
  const age = n / 365;
  const growth = 1 + age * 0.42;
  const season = 1 + 0.1 * Math.sin((2 * Math.PI * (n + 40)) / 365);
  const invoices = Math.round(
    34 * growth * season * weekdayFactor[date.getDay()]! * (0.88 + 0.24 * noise(n, 1)),
  );
  const collected = Math.round(invoices * 5_150 * (0.86 + 0.28 * noise(n, 2)));
  const daysToPay = 17.5 - age * 2.6 + (noise(n, 3) - 0.5) * 4;
  const overdueRate = 0.104 - age * 0.034 + (noise(n, 4) - 0.5) * 0.03;
  // Mobile money grows from 31% to about 45% of payments over the two years.
  const mobile = 0.31 + age * 0.07;
  const card = 0.09 + age * 0.015;
  const cash = 0.08 - age * 0.02;
  const bank = 1 - mobile - card - cash;
  return {
    date,
    invoices,
    collected,
    payDays: daysToPay * invoices,
    overdue: Math.round(invoices * Math.max(overdueRate, 0.02)),
    methods: {
      "Mobile money": collected * mobile,
      "Bank transfer": collected * bank,
      Card: collected * card,
      Cash: collected * cash,
    },
    age,
  };
}

function days(range: DateRange): Day[] {
  return eachDay(range).map(day);
}

function shareOf(
  list: ReadonlyArray<{ weight: number; trend: number }>,
  entry: { weight: number; trend: number },
  age: number,
): number {
  const total = list.reduce((sum, item) => sum + item.weight * (1 + item.trend * age), 0);
  return (entry.weight * (1 + entry.trend * age)) / total;
}

interface Totals {
  collected: number;
  invoices: number;
  daysToPay: number;
  overdueRate: number;
  byMethod: Record<PaymentMethod, number>;
  byCity: Map<string, number>;
  byCustomer: Map<string, { collected: number; invoices: number }>;
}

function totals(range: DateRange): Totals {
  const list = days(range);
  const collected = list.reduce((sum, entry) => sum + entry.collected, 0);
  const invoices = list.reduce((sum, entry) => sum + entry.invoices, 0);
  const payDays = list.reduce((sum, entry) => sum + entry.payDays, 0);
  const overdue = list.reduce((sum, entry) => sum + entry.overdue, 0);
  const byMethod = Object.fromEntries(
    paymentMethods.map((method) => [
      method,
      list.reduce((sum, entry) => sum + entry.methods[method], 0),
    ]),
  ) as Record<PaymentMethod, number>;
  const byCity = new Map<string, number>();
  const byCustomer = new Map<string, { collected: number; invoices: number }>();
  for (const entry of list) {
    for (const city of cities) {
      const value = entry.collected * shareOf(cities, city, entry.age);
      byCity.set(city.city, (byCity.get(city.city) ?? 0) + value);
    }
    for (const customer of customers) {
      const share = shareOf(customers, customer, entry.age) * 0.62;
      const current = byCustomer.get(customer.name) ?? { collected: 0, invoices: 0 };
      current.collected += entry.collected * share;
      current.invoices += entry.invoices * share;
      byCustomer.set(customer.name, current);
    }
  }
  return {
    collected,
    invoices,
    daysToPay: invoices > 0 ? payDays / invoices : 0,
    overdueRate: invoices > 0 ? overdue / invoices : 0,
    byMethod,
    byCity,
    byCustomer,
  };
}

export interface SeriesPoint {
  /** ISO day of the point (the week's first day for weekly points). */
  day: string;
  collected: number;
  /** The comparison period's value at the same position. */
  previous?: number;
}

/** Daily points up to 92 days; weekly sums beyond, so a year stays readable. */
function series(range: DateRange): Array<{ day: string; collected: number }> {
  const list = days(range);
  if (daysInRange(range) <= 92) {
    return list.map((entry) => ({ day: isoDate(entry.date), collected: entry.collected }));
  }
  const weeks: Array<{ day: string; collected: number }> = [];
  for (let index = 0; index < list.length; index += 7) {
    const week = list.slice(index, index + 7);
    weeks.push({
      day: isoDate(week[0]!.date),
      collected: week.reduce((sum, entry) => sum + entry.collected, 0),
    });
  }
  return weeks;
}

/** The running total at each point, so two periods compare however their weekdays fall. */
function runningTotal<T extends { collected: number }>(points: T[]): T[] {
  let total = 0;
  return points.map((point) => {
    total += point.collected;
    return { ...point, collected: total };
  });
}

export interface CustomerRow {
  customer: string;
  invoices: number;
  collected: number;
  change: number | null;
  daysToPay: number;
}

export interface CollectionsReport {
  period: AnalyticsPeriod;
  current: Omit<Totals, "byCity" | "byCustomer" | "byMethod">;
  previous: Omit<Totals, "byCity" | "byCustomer" | "byMethod"> | null;
  /** Daily (or weekly) collected amounts, for the sparkline. */
  trend: number[];
  /** The running total through the period, with the comparison period's beside it. */
  series: SeriesPoint[];
  weekly: boolean;
  methods: Array<{ method: PaymentMethod; collected: number }>;
  cities: BreakdownItem[];
  customers: CustomerRow[];
  insights: AnalyticsInsight[];
}

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "ETB",
  notation: "compact",
  maximumFractionDigits: 1,
});

/** The collections report for a period, worked out at once. */
export function collectionsReport(period: AnalyticsPeriod): CollectionsReport {
  const range = { from: startOfDay(period.range.from), to: startOfDay(period.range.to) };
  const compare = comparisonRange({ range, comparison: period.comparison });
  const now = totals(range);
  const before = compare ? totals(compare) : null;
  const points = runningTotal(series(range));
  const previousPoints = compare ? runningTotal(series(compare)) : [];
  const methods = paymentMethods.map((method) => ({ method, collected: now.byMethod[method] }));

  const cityItems: BreakdownItem[] = cities
    .map((city) => ({
      label: city.city,
      value: Math.round(now.byCity.get(city.city) ?? 0),
      previous: before ? Math.round(before.byCity.get(city.city) ?? 0) : null,
    }))
    .sort((a, b) => b.value - a.value);

  const customerRows: CustomerRow[] = customers.map((customer) => {
    const current = now.byCustomer.get(customer.name) ?? { collected: 0, invoices: 0 };
    const earlier = before?.byCustomer.get(customer.name);
    return {
      customer: customer.name,
      invoices: Math.round(current.invoices),
      collected: Math.round(current.collected),
      change:
        earlier && earlier.collected > 0
          ? (current.collected - earlier.collected) / earlier.collected
          : null,
      daysToPay: customer.days,
    };
  });

  const fastest = [...cityItems]
    .filter((item) => item.previous)
    .map((item) => ({ ...item, change: item.value / item.previous! - 1 }))
    .sort((a, b) => b.change - a.change)[0];
  const mobileShare = now.byMethod["Mobile money"] / now.collected;
  const insights: AnalyticsInsight[] = [
    {
      id: "mobile",
      tone: "neutral",
      title: `Mobile money brought in ${Math.round(mobileShare * 100)}% of payments`,
      detail:
        mobileShare > now.byMethod["Bank transfer"] / now.collected
          ? "It is now ahead of bank transfer. Keep the payment link on every reminder."
          : "Bank transfer still leads. Customers who get a payment link pay sooner.",
    },
  ];
  if (before && fastest && fastest.change > 0) {
    insights.push({
      id: "city",
      tone: "positive",
      title: `${fastest.label} grew fastest, up ${Math.round(fastest.change * 100)}%`,
      detail: `${money.format(fastest.value)} collected in the period.`,
    });
  }
  if (before) {
    const faster = now.daysToPay < before.daysToPay;
    insights.push({
      id: "days",
      tone: faster ? "positive" : "negative",
      title: faster
        ? `Customers paid ${(before.daysToPay - now.daysToPay).toFixed(1)} days sooner`
        : `Customers took ${(now.daysToPay - before.daysToPay).toFixed(1)} days longer to pay`,
      detail: faster
        ? "Automatic reminders are working. Try a second reminder at 7 days."
        : "Check which customers are behind and send a statement.",
    });
  }
  insights.push({
    id: "late",
    tone: "warning",
    title: "Entoto Builders takes 31 days to pay on average",
    detail: "That's twice your average. Consider a deposit on new invoices.",
  });

  return {
    period,
    current: {
      collected: now.collected,
      invoices: now.invoices,
      daysToPay: now.daysToPay,
      overdueRate: now.overdueRate,
    },
    previous: before
      ? {
          collected: before.collected,
          invoices: before.invoices,
          daysToPay: before.daysToPay,
          overdueRate: before.overdueRate,
        }
      : null,
    trend: series(range).map((point) => point.collected),
    series: points.map((point, index) => ({
      ...point,
      ...(compare ? { previous: previousPoints[index]?.collected ?? 0 } : {}),
    })),
    weekly: daysInRange(range) > 92,
    methods,
    cities: cityItems,
    customers: customerRows,
    insights: insights.slice(0, 4),
  };
}

/** Stands in for a request to your API: the same report, after a short wait. */
export function fetchCollectionsReport(period: AnalyticsPeriod): Promise<CollectionsReport> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(collectionsReport(period)), 450);
  });
}
