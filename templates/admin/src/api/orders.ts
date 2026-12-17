import {
  orderStatuses,
  paymentMethods,
  salesChannels,
  type Order,
  type OrderStatus,
  type PaymentMethod,
  type SalesChannel,
} from "../data/types.js";

/** One page request, as a server API would receive it. */
export interface ListQuery<TFilters> {
  pageIndex: number;
  pageSize: number;
  sorting: ReadonlyArray<{ id: string; desc: boolean }>;
  search: string;
  filters: TFilters;
}

export interface ListResult<TRow> {
  rows: TRow[];
  /** Rows matching the query across all pages. */
  rowCount: number;
}

export interface OrderFilters {
  status?: readonly OrderStatus[];
  channel?: readonly SalesChannel[];
  payment?: readonly PaymentMethod[];
  /** ISO dates, inclusive. */
  from?: string;
  to?: string;
}

/** Order counts per status, channel and payment method, for filters and navigation badges. */
export interface OrdersSummary {
  total: number;
  status: Record<OrderStatus, number>;
  channel: Record<SalesChannel, number>;
  payment: Record<PaymentMethod, number>;
}

/**
 * Everything the orders screens need from a backend. The template ships an in-memory adapter;
 * implement this interface over your REST or GraphQL API to use the screens unchanged.
 */
export interface OrdersAdapter {
  list(query: ListQuery<OrderFilters>, signal?: AbortSignal): Promise<ListResult<Order>>;
  /** Every order matching the filters, for exports. */
  listAll(query: Omit<ListQuery<OrderFilters>, "pageIndex" | "pageSize">): Promise<Order[]>;
  get(id: string): Promise<Order | undefined>;
  /** Counts for the orders matching a search and date range, ignoring the other filters. */
  summary(query?: Pick<OrderFilters, "from" | "to"> & { search?: string }): Promise<OrdersSummary>;
  /** Changes one order, such as its note or status, and returns it. */
  update(id: string, change: Partial<Omit<Order, "id">>): Promise<Order>;
  setStatus(ids: readonly string[], status: OrderStatus): Promise<void>;
  remove(ids: readonly string[]): Promise<void>;
  /** Adds imported orders and returns how many were added. */
  import(orders: readonly Order[]): Promise<number>;
}

export class AdapterError extends Error {
  override name = "AdapterError";
}

function abortable(ms: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason);
      return;
    }
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(signal.reason);
      },
      { once: true },
    );
  });
}

const searchable = (order: Order) =>
  `${order.id} ${order.customerName} ${order.customerEmail} ${order.city}`.toLowerCase();

function compare(a: Order, b: Order, id: string): number {
  const key = id as keyof Order;
  const left = a[key];
  const right = b[key];
  if (typeof left === "number" && typeof right === "number") return left - right;
  return String(left).localeCompare(String(right));
}

/** Applies a query's search, filters and sorting, as a server would. */
export function queryOrders(
  orders: readonly Order[],
  query: Omit<ListQuery<OrderFilters>, "pageIndex" | "pageSize">,
): Order[] {
  const term = query.search.trim().toLowerCase();
  const { status, channel, payment, from, to } = query.filters;
  const result = orders.filter((order) => {
    if (term && !searchable(order).includes(term)) return false;
    if (status?.length && !status.includes(order.status)) return false;
    if (channel?.length && !channel.includes(order.channel)) return false;
    if (payment?.length && !payment.includes(order.payment)) return false;
    const day = order.placedAt.slice(0, 10);
    if (from && day < from) return false;
    if (to && day > to) return false;
    return true;
  });
  const sorting = query.sorting.length > 0 ? query.sorting : [{ id: "placedAt", desc: true }];
  return result.sort((a, b) => {
    for (const { id, desc } of sorting) {
      const order = compare(a, b, id);
      if (order !== 0) return desc ? -order : order;
    }
    return 0;
  });
}

function emptyCounts<T extends string>(keys: readonly T[]): Record<T, number> {
  return Object.fromEntries(keys.map((key) => [key, 0])) as Record<T, number>;
}

/** Counts orders by status, channel and payment method. */
export function summarizeOrders(orders: readonly Order[]): OrdersSummary {
  const summary: OrdersSummary = {
    total: orders.length,
    status: emptyCounts(orderStatuses),
    channel: emptyCounts(salesChannels),
    payment: emptyCounts(paymentMethods),
  };
  for (const order of orders) {
    summary.status[order.status] += 1;
    summary.channel[order.channel] += 1;
    summary.payment[order.payment] += 1;
  }
  return summary;
}

export interface MemoryAdapterOptions {
  /** Simulated network delay in milliseconds, as [min, max]. */
  latency?: readonly [number, number];
}

/**
 * An in-memory orders API with realistic delays, for the template and its tests. Call
 * `failNextRequest()` to see how the screens recover from an error.
 */
export function createMemoryOrdersAdapter(
  initial: readonly Order[],
  { latency = [280, 620] }: MemoryAdapterOptions = {},
): OrdersAdapter & { failNextRequest: () => void } {
  let orders = [...initial];
  let failNext = false;
  const wait = (signal?: AbortSignal) =>
    abortable(latency[0] + Math.random() * (latency[1] - latency[0]), signal);
  const check = () => {
    if (failNext) {
      failNext = false;
      throw new AdapterError("The orders service didn't respond. Your filters are kept.");
    }
  };

  return {
    failNextRequest() {
      failNext = true;
    },
    async list(query, signal) {
      await wait(signal);
      check();
      const matching = queryOrders(orders, query);
      const start = query.pageIndex * query.pageSize;
      return { rows: matching.slice(start, start + query.pageSize), rowCount: matching.length };
    },
    async listAll(query) {
      await wait();
      check();
      return queryOrders(orders, query);
    },
    async get(id) {
      await wait();
      check();
      return orders.find((order) => order.id === id);
    },
    async summary(query = {}) {
      await wait();
      check();
      return summarizeOrders(
        queryOrders(orders, {
          search: query.search ?? "",
          sorting: [],
          filters: {
            ...(query.from ? { from: query.from } : {}),
            ...(query.to ? { to: query.to } : {}),
          },
        }),
      );
    },
    async update(id, change) {
      await wait();
      check();
      const current = orders.find((order) => order.id === id);
      if (!current) throw new AdapterError(`Order ${id} no longer exists.`);
      const next = { ...current, ...change };
      orders = orders.map((order) => (order.id === id ? next : order));
      return next;
    },
    async setStatus(ids, status) {
      await wait();
      check();
      const chosen = new Set(ids);
      orders = orders.map((order) => (chosen.has(order.id) ? { ...order, status } : order));
    },
    async remove(ids) {
      await wait();
      check();
      const chosen = new Set(ids);
      orders = orders.filter((order) => !chosen.has(order.id));
    },
    async import(incoming) {
      await wait();
      check();
      const known = new Set(orders.map((order) => order.id));
      const fresh = incoming.filter((order) => !known.has(order.id));
      orders = [...fresh, ...orders];
      return fresh.length;
    },
  };
}
