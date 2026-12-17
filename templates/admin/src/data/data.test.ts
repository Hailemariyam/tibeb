import { describe, expect, it } from "vitest";
import { createMemoryOrdersAdapter, queryOrders } from "../api/orders.js";
import { createDataset } from "./dataset.js";
import {
  change,
  dailySeries,
  kpis,
  lastDays,
  previousRange,
  revenueByChannel,
  topProducts,
} from "./metrics.js";

const now = new Date("2026-12-14T15:30:00Z");

describe("createDataset", () => {
  it("is deterministic and internally consistent", () => {
    const a = createDataset(now);
    const b = createDataset(now);
    expect(a.orders.map((order) => order.id)).toEqual(b.orders.map((order) => order.id));
    expect(a.orders.length).toBeGreaterThan(1_000);
    expect(a.customers).toHaveLength(240);
    for (const order of a.orders.slice(0, 50)) {
      const lines = order.lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0);
      expect(order.subtotal).toBe(lines);
      expect(order.total).toBe(order.subtotal + order.shipping);
      expect(new Date(order.placedAt).getTime()).toBeLessThanOrEqual(now.getTime());
    }
    // Newest first.
    expect(a.orders[0]!.placedAt >= a.orders[1]!.placedAt).toBe(true);
  });
});

describe("metrics", () => {
  const data = createDataset(now);

  it("computes KPIs for a range and compares with the previous one", () => {
    const range = lastDays(now, 30);
    expect(range).toEqual({ from: "2026-11-15", to: "2026-12-14" });
    expect(previousRange(range)).toEqual({ from: "2026-10-16", to: "2026-11-14" });
    const current = kpis(data.orders, range);
    expect(current.revenue).toBeGreaterThan(0);
    expect(current.averageOrder).toBeCloseTo(current.revenue / current.orders);
    expect(change(120, 100)).toBeCloseTo(0.2);
    expect(change(5, 0)).toBe(0);
  });

  it("builds a point for every day and ranks channels and products", () => {
    const range = lastDays(now, 14);
    const series = dailySeries(data.orders, range);
    expect(series).toHaveLength(14);
    expect(series.at(-1)?.day).toBe("2026-12-14");
    const channels = revenueByChannel(data.orders, range);
    expect(channels[0]!.revenue).toBeGreaterThanOrEqual(channels.at(-1)!.revenue);
    const top = topProducts(data.orders, data.products, range, 3);
    expect(top).toHaveLength(3);
    expect(top[0]!.revenue).toBeGreaterThanOrEqual(top[1]!.revenue);
  });
});

describe("orders adapter", () => {
  const data = createDataset(now);

  it("searches, filters, sorts and pages like a server", async () => {
    const api = createMemoryOrdersAdapter(data.orders, { latency: [0, 0] });
    const result = await api.list({
      pageIndex: 1,
      pageSize: 10,
      sorting: [{ id: "total", desc: true }],
      search: "",
      filters: { status: ["delivered"] },
    });
    expect(result.rows).toHaveLength(10);
    expect(result.rows.every((order) => order.status === "delivered")).toBe(true);
    expect(result.rows[0]!.total).toBeGreaterThanOrEqual(result.rows[9]!.total);
    const all = queryOrders(data.orders, {
      sorting: [{ id: "total", desc: true }],
      search: "",
      filters: { status: ["delivered"] },
    });
    expect(result.rowCount).toBe(all.length);
    expect(result.rows[0]).toEqual(all[10]);
  });

  it("updates, removes and imports, and can fail one request", async () => {
    const api = createMemoryOrdersAdapter(data.orders, { latency: [0, 0] });
    const [first, second] = data.orders;
    await api.setStatus([first!.id], "shipped");
    expect((await api.get(first!.id))?.status).toBe("shipped");
    await api.remove([second!.id]);
    expect(await api.get(second!.id)).toBeUndefined();
    expect(await api.import([{ ...first!, id: "AA-99999" }, first!])).toBe(1);
    expect((await api.update(first!.id, { note: "Gift wrap" })).note).toBe("Gift wrap");
    const summary = await api.summary();
    expect(summary.total).toBe(data.orders.length);
    expect(Object.values(summary.status).reduce((sum, n) => sum + n, 0)).toBe(summary.total);
    expect(summary.status.shipped).toBeGreaterThan(0);

    api.failNextRequest();
    await expect(api.get(first!.id)).rejects.toThrow(/didn't respond/);
    await expect(api.get(first!.id)).resolves.toBeDefined();
  });

  it("stops waiting when a request is aborted", async () => {
    const api = createMemoryOrdersAdapter(data.orders, { latency: [50, 50] });
    const controller = new AbortController();
    const request = api.list(
      { pageIndex: 0, pageSize: 10, sorting: [], search: "", filters: {} },
      controller.signal,
    );
    controller.abort(new Error("superseded"));
    await expect(request).rejects.toThrow("superseded");
  });
});
