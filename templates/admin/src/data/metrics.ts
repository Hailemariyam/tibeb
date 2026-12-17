import type { Collection, Order, Product, SalesChannel } from "./types.js";

const DAY = 86_400_000;

/** Orders that count as revenue: not cancelled or refunded. */
export function isRevenue(order: Order): boolean {
  return order.status !== "cancelled" && order.status !== "refunded";
}

export interface DateRange {
  /** Inclusive start, as an ISO date (YYYY-MM-DD). */
  from: string;
  /** Inclusive end, as an ISO date. */
  to: string;
}

export function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** The last `days` days up to and including `now`. */
export function lastDays(now: Date, days: number): DateRange {
  return { from: isoDay(new Date(now.getTime() - (days - 1) * DAY)), to: isoDay(now) };
}

/** The range of the same length just before `range`, for comparisons. */
export function previousRange(range: DateRange): DateRange {
  const from = new Date(`${range.from}T00:00:00Z`).getTime();
  const to = new Date(`${range.to}T00:00:00Z`).getTime();
  const length = to - from + DAY;
  return { from: isoDay(new Date(from - length)), to: isoDay(new Date(to - length)) };
}

export function inRange(order: Order, range: DateRange): boolean {
  const day = order.placedAt.slice(0, 10);
  return day >= range.from && day <= range.to;
}

export interface Kpis {
  revenue: number;
  orders: number;
  averageOrder: number;
  customers: number;
  refundRate: number;
}

export function kpis(orders: readonly Order[], range: DateRange): Kpis {
  const within = orders.filter((order) => inRange(order, range));
  const paid = within.filter(isRevenue);
  const revenue = paid.reduce((sum, order) => sum + order.total, 0);
  const refunded = within.filter((order) => order.status === "refunded").length;
  return {
    revenue,
    orders: paid.length,
    averageOrder: paid.length > 0 ? revenue / paid.length : 0,
    customers: new Set(paid.map((order) => order.customerId)).size,
    refundRate: within.length > 0 ? refunded / within.length : 0,
  };
}

/** Relative change from `previous` to `current`; 0 when there is nothing to compare with. */
export function change(current: number, previous: number): number {
  return previous === 0 ? 0 : (current - previous) / previous;
}

export interface DailyPoint {
  day: string;
  revenue: number;
  orders: number;
}

export function dailySeries(orders: readonly Order[], range: DateRange): DailyPoint[] {
  const byDay = new Map<string, DailyPoint>();
  const start = new Date(`${range.from}T00:00:00Z`).getTime();
  const end = new Date(`${range.to}T00:00:00Z`).getTime();
  for (let time = start; time <= end; time += DAY) {
    const day = isoDay(new Date(time));
    byDay.set(day, { day, revenue: 0, orders: 0 });
  }
  for (const order of orders) {
    if (!isRevenue(order)) continue;
    const point = byDay.get(order.placedAt.slice(0, 10));
    if (!point) continue;
    point.revenue += order.total;
    point.orders += 1;
  }
  return [...byDay.values()];
}

/** Groups daily points into weeks (starting on each range's first day), for long ranges. */
export function weeklySeries(points: readonly DailyPoint[]): DailyPoint[] {
  const weeks: DailyPoint[] = [];
  points.forEach((point, index) => {
    if (index % 7 === 0) weeks.push({ day: point.day, revenue: 0, orders: 0 });
    const week = weeks[weeks.length - 1]!;
    week.revenue += point.revenue;
    week.orders += point.orders;
  });
  return weeks;
}

export function revenueByChannel(
  orders: readonly Order[],
  range: DateRange,
): Array<{ channel: SalesChannel; revenue: number }> {
  const totals = new Map<SalesChannel, number>();
  for (const order of orders) {
    if (!isRevenue(order) || !inRange(order, range)) continue;
    totals.set(order.channel, (totals.get(order.channel) ?? 0) + order.total);
  }
  return [...totals]
    .map(([channel, revenue]) => ({ channel, revenue }))
    .sort((a, b) => b.revenue - a.revenue);
}

export function revenueByCollection(
  orders: readonly Order[],
  products: readonly Product[],
  range: DateRange,
): Array<{ collection: Collection; revenue: number; units: number }> {
  const collectionOf = new Map(products.map((product) => [product.id, product.collection]));
  const totals = new Map<Collection, { revenue: number; units: number }>();
  for (const order of orders) {
    if (!isRevenue(order) || !inRange(order, range)) continue;
    for (const line of order.lines) {
      const collection = collectionOf.get(line.productId);
      if (!collection) continue;
      const entry = totals.get(collection) ?? { revenue: 0, units: 0 };
      entry.revenue += line.quantity * line.unitPrice;
      entry.units += line.quantity;
      totals.set(collection, entry);
    }
  }
  return [...totals]
    .map(([collection, entry]) => ({ collection, ...entry }))
    .sort((a, b) => b.revenue - a.revenue);
}

export function revenueByCity(
  orders: readonly Order[],
  range: DateRange,
  limit = 6,
): Array<{ city: string; revenue: number; orders: number }> {
  const totals = new Map<string, { revenue: number; orders: number }>();
  for (const order of orders) {
    if (!isRevenue(order) || !inRange(order, range)) continue;
    const entry = totals.get(order.city) ?? { revenue: 0, orders: 0 };
    entry.revenue += order.total;
    entry.orders += 1;
    totals.set(order.city, entry);
  }
  return [...totals]
    .map(([city, entry]) => ({ city, ...entry }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, limit);
}

export function topProducts(
  orders: readonly Order[],
  products: readonly Product[],
  range: DateRange,
  limit = 5,
): Array<{ product: Product; revenue: number; units: number }> {
  const totals = new Map<string, { revenue: number; units: number }>();
  for (const order of orders) {
    if (!isRevenue(order) || !inRange(order, range)) continue;
    for (const line of order.lines) {
      const entry = totals.get(line.productId) ?? { revenue: 0, units: 0 };
      entry.revenue += line.quantity * line.unitPrice;
      entry.units += line.quantity;
      totals.set(line.productId, entry);
    }
  }
  return products
    .map((product) => ({ product, ...(totals.get(product.id) ?? { revenue: 0, units: 0 }) }))
    .filter((entry) => entry.units > 0)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, limit);
}
