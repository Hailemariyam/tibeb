import { BarChart, ComposedChart, DonutChart, type ChartConfig } from "@tibeb-ui/charts";
import { DashboardPage } from "@tibeb-ui/dashboard";
import { StatCard } from "@tibeb-ui/data-display";
import { DateRangePicker, type DateRangeValue } from "@tibeb-ui/forms";
import { DataTable, createColumnHelper } from "@tibeb-ui/tables";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Label,
  SegmentedControl,
  Switch,
} from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { Banknote, Gauge, ReceiptText, Undo2, UsersRound } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { StockBadge } from "../components/status.js";
import { ProductSwatch } from "../components/swatch.js";
import {
  change,
  dailySeries,
  isoDay,
  isRevenue,
  kpis,
  lastDays,
  previousRange,
  revenueByChannel,
  revenueByCity,
  revenueByCollection,
  topProducts,
  weeklySeries,
  type DailyPoint,
  type DateRange,
} from "../data/metrics.js";
import { salesChannels, type Collection, type Order, type Product } from "../data/types.js";
import { count, date, day, LOCALE, money, moneyCompact, percent } from "../lib/format.js";
import { useAdminStore } from "../state/store.js";

const DAY = 86_400_000;
/** The sample data reaches this many days back from "now". */
const HISTORY_DAYS = 183;

type Period = "7" | "30" | "90" | "180";

const periodOptions: ReadonlyArray<{ value: Period; label: string; ariaLabel: string }> = [
  { value: "7", label: "7D", ariaLabel: "Last 7 days" },
  { value: "30", label: "30D", ariaLabel: "Last 30 days" },
  { value: "90", label: "90D", ariaLabel: "Last 90 days" },
  { value: "180", label: "180D", ariaLabel: "Last 180 days" },
];

const collections: readonly Collection[] = ["Coffee", "Textiles", "Jewelry", "Leather", "Home"];
const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** A calendar date picked in the browser's time zone, as an ISO day. */
function localIso(value: Date): string {
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const dayOfMonth = String(value.getDate()).padStart(2, "0");
  return `${String(value.getFullYear())}-${month}-${dayOfMonth}`;
}

/** An ISO day as a local calendar date, for the date picker. */
function localDate(iso: string): Date {
  const [year, month, dayOfMonth] = iso.split("-").map(Number);
  return new Date(year!, month! - 1, dayOfMonth);
}

function rangeDays(range: DateRange): number {
  return Math.round((Date.parse(range.to) - Date.parse(range.from)) / DAY) + 1;
}

/** "Nov 15 – Dec 14, 2026". */
export function rangeLabel(range: DateRange): string {
  const format = new Intl.DateTimeFormat(LOCALE, {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
  return format.formatRange(new Date(`${range.from}T00:00:00Z`), new Date(`${range.to}T00:00:00Z`));
}

/** Weekday in Addis Ababa (UTC+3), Monday first. */
function weekdayIndex(order: Order): number {
  const local = new Date(Date.parse(order.placedAt) + 3 * 3_600_000);
  return (local.getUTCDay() + 6) % 7;
}

interface ReportRow {
  product: Product;
  units: number;
  revenue: number;
  share: number;
  averagePrice: number;
}

const column = createColumnHelper<ReportRow>();
const reportColumns = [
  column.accessor((row) => row.product.name, {
    id: "product",
    header: "Product",
    enableHiding: false,
    cell: ({ row }) => (
      <div className="flex min-w-0 items-center gap-3">
        <ProductSwatch
          hue={row.original.product.hue}
          collection={row.original.product.collection}
          className="size-9"
        />
        <div className="grid min-w-0">
          <span className="truncate font-medium">{row.original.product.name}</span>
          <span className="truncate text-xs text-muted-foreground">{row.original.product.sku}</span>
        </div>
      </div>
    ),
  }),
  column.accessor((row) => row.product.collection, {
    id: "collection",
    header: "Collection",
  }),
  column.accessor("units", {
    header: "Units",
    meta: { align: "end" },
    enableGlobalFilter: false,
    cell: (info) => <span className="tabular-nums">{count(info.getValue())}</span>,
  }),
  column.accessor("revenue", {
    header: "Revenue",
    meta: { align: "end" },
    enableGlobalFilter: false,
    cell: (info) => <span className="font-medium tabular-nums">{money(info.getValue())}</span>,
  }),
  column.accessor("share", {
    header: "Share",
    meta: {
      align: "end",
      exportValue: (row: ReportRow) => Math.round(row.share * 1000) / 10,
      title: "Share of revenue (%)",
    },
    enableGlobalFilter: false,
    cell: (info) => (
      <span className="inline-flex items-center justify-end gap-2">
        <span
          aria-hidden="true"
          className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-muted @lg/page:block"
        >
          <span
            className="block h-full rounded-full bg-primary"
            style={{ width: `${String(Math.min(info.getValue() * 100 * 4, 100))}%` }}
          />
        </span>
        <span className="w-12 tabular-nums">{percent(info.getValue())}</span>
      </span>
    ),
  }),
  column.accessor("averagePrice", {
    header: "Avg. price",
    meta: { align: "end", exportValue: (row: ReportRow) => Math.round(row.averagePrice) },
    enableGlobalFilter: false,
    cell: (info) => <span className="tabular-nums">{money(info.getValue())}</span>,
  }),
  column.accessor((row) => row.product.stock, {
    id: "stock",
    header: "Stock",
    meta: { align: "end" },
    enableGlobalFilter: false,
    cell: ({ row }) => <StockBadge product={row.original.product} />,
  }),
];

const channelConfig = Object.fromEntries(
  salesChannels.map((channel) => [channel, { label: channel }]),
) satisfies ChartConfig;

/**
 * Sales analytics for any period: headline figures compared with the period before, revenue over
 * time, when and where people buy, and a product report to export.
 */
export function AnalyticsPage() {
  const { dataset, now, products } = useAdminStore();
  const compareId = useId();
  const [period, setPeriod] = useState<Period | "custom">("30");
  const [custom, setCustom] = useState<DateRange | null>(null);
  const [compare, setCompare] = useState(true);

  const { from, to }: DateRange =
    period === "custom" && custom
      ? custom
      : lastDays(now, Number(period === "custom" ? 30 : period));
  const range: DateRange = { from, to };
  const previous = previousRange(range);
  const historyStart = isoDay(new Date(now.getTime() - (HISTORY_DAYS - 1) * DAY));
  const hasHistory = previous.from >= historyStart;
  const comparing = compare && hasHistory;
  const days = rangeDays(range);
  const weekly = days > 45;

  const report = useMemo(() => {
    const range: DateRange = { from, to };
    const previous = previousRange(range);
    const weekly = rangeDays(range) > 45;
    const orders = dataset.orders;
    const current = kpis(orders, range);
    const before = kpis(orders, previous);
    const daily = dailySeries(orders, range);
    const dailyBefore = dailySeries(orders, previous);
    const series: DailyPoint[] = weekly ? weeklySeries(daily) : daily;
    const seriesBefore: DailyPoint[] = weekly ? weeklySeries(dailyBefore) : dailyBefore;

    const inRangeOrders = orders.filter((order) => {
      const placed = order.placedAt.slice(0, 10);
      return placed >= range.from && placed <= range.to && isRevenue(order);
    });

    const byWeekday = weekdays.map((name) => ({ weekday: name.slice(0, 3), name, orders: 0 }));
    for (const order of inRangeOrders) byWeekday[weekdayIndex(order)]!.orders += 1;

    // A customer is new in the period when their first order falls inside it.
    const firstOrder = new Map<string, string>();
    for (const order of orders) {
      if (!isRevenue(order)) continue;
      const known = firstOrder.get(order.customerId);
      if (!known || order.placedAt < known) firstOrder.set(order.customerId, order.placedAt);
    }
    const mix = { newCustomers: 0, returning: 0, newRevenue: 0, returningRevenue: 0 };
    const seen = new Set<string>();
    for (const order of inRangeOrders) {
      const isNew = (firstOrder.get(order.customerId) ?? "").slice(0, 10) >= range.from;
      if (isNew) mix.newRevenue += order.total;
      else mix.returningRevenue += order.total;
      if (seen.has(order.customerId)) continue;
      seen.add(order.customerId);
      if (isNew) mix.newCustomers += 1;
      else mix.returning += 1;
    }

    const ranked = topProducts(orders, products, range, products.length);
    const total = ranked.reduce((sum, entry) => sum + entry.revenue, 0);
    const rows: ReportRow[] = ranked.map((entry) => ({
      product: entry.product,
      units: entry.units,
      revenue: entry.revenue,
      share: total > 0 ? entry.revenue / total : 0,
      averagePrice: entry.units > 0 ? entry.revenue / entry.units : entry.product.price,
    }));

    return {
      current,
      before,
      chart: series.map((point, index) => ({
        day: point.day,
        revenue: point.revenue,
        previous: seriesBefore[index]?.revenue ?? 0,
      })),
      trend: {
        revenue: daily.map((point) => point.revenue),
        orders: daily.map((point) => point.orders),
        average: daily.map((point) => (point.orders > 0 ? point.revenue / point.orders : 0)),
      },
      channels: revenueByChannel(orders, range),
      collections: revenueByCollection(orders, products, range),
      cities: revenueByCity(orders, range, 6),
      byWeekday,
      mix,
      rows,
    };
  }, [dataset.orders, products, from, to]);

  const { current, before } = report;
  const vs = { label: "vs previous period" };
  const delta = (now: number, then: number) =>
    hasHistory ? { delta: { value: change(now, then), ...vs } } : {};
  const periodName = period === "custom" ? rangeLabel(range) : `Last ${count(Number(period))} days`;
  const cityTotal = report.cities.reduce((sum, city) => sum + city.revenue, 0);
  const mixCustomers = report.mix.newCustomers + report.mix.returning;
  const newShare = mixCustomers > 0 ? report.mix.newCustomers / mixCustomers : 0;
  // Revenue wears the brand color on every chart; the previous period recedes as a dashed line.
  const chartConfig: ChartConfig = comparing
    ? {
        revenue: { label: "This period", type: "area", color: "var(--tb-primary)" },
        previous: {
          label: "Previous period",
          type: "line",
          color: "var(--tb-muted-foreground)",
          dashed: true,
        },
      }
    : { revenue: { label: "Revenue", type: "area", color: "var(--tb-primary)" } };

  return (
    <DashboardPage
      title="Analytics"
      description={
        <>
          <span className="font-medium text-foreground">{periodName}</span>
          {period === "custom" ? null : <> · {rangeLabel(range)}</>}
          {comparing ? <>, compared with {rangeLabel(previous)}</> : null}
        </>
      }
      actions={
        <>
          <SegmentedControl<Period | "custom">
            aria-label="Period"
            // A custom range checks none of the presets.
            value={period}
            onValueChange={(value) => {
              setPeriod(value);
              setCustom(null);
            }}
            options={periodOptions}
          />
          <DateRangePicker
            // A select-only combobox: the label names it and its text is read as the value.
            aria-label="Custom range"
            className="w-auto min-w-56"
            value={{ from: localDate(range.from), to: localDate(range.to) }}
            onValueChange={(value: DateRangeValue | null) => {
              if (!value) return;
              setCustom({ from: localIso(value.from), to: localIso(value.to) });
              setPeriod("custom");
            }}
            minDate={localDate(historyStart)}
            maxDate={localDate(isoDay(now))}
            presets={[
              {
                label: "This month",
                value: {
                  from: localDate(`${isoDay(now).slice(0, 7)}-01`),
                  to: localDate(isoDay(now)),
                },
              },
              {
                label: "Last 14 days",
                value: {
                  from: localDate(lastDays(now, 14).from),
                  to: localDate(isoDay(now)),
                },
              },
              {
                label: "Last quarter",
                value: {
                  from: localDate(lastDays(now, 91).from),
                  to: localDate(isoDay(now)),
                },
              },
            ]}
          />
          <div className="flex h-control-md items-center gap-2 rounded-lg border bg-surface px-3">
            <Switch
              id={compareId}
              size="sm"
              checked={compare}
              onCheckedChange={setCompare}
              disabled={!hasHistory}
            />
            <Label htmlFor={compareId} className="text-sm whitespace-nowrap">
              Compare
              <span className="sr-only"> to the previous period</span>
            </Label>
          </div>
        </>
      }
    >
      {hasHistory ? null : (
        <p className="rounded-lg border border-dashed px-4 py-3 text-sm text-muted-foreground">
          The sample data starts on {date(historyStart)}, so this period has nothing earlier to
          compare with.
        </p>
      )}

      <section
        aria-label="Headline figures"
        className="grid gap-4 @lg/page:grid-cols-2 @4xl/page:grid-cols-5"
      >
        <StatCard
          label="Revenue"
          icon={<Banknote />}
          value={moneyCompact(current.revenue)}
          {...delta(current.revenue, before.revenue)}
          trend={report.trend.revenue}
          trendLabel="Daily revenue"
          footer={money(current.revenue)}
          locale={LOCALE}
        />
        <StatCard
          label="Orders"
          icon={<ReceiptText />}
          value={count(current.orders)}
          {...delta(current.orders, before.orders)}
          trend={report.trend.orders}
          trendLabel="Daily orders"
          locale={LOCALE}
        />
        <StatCard
          label="Average order"
          icon={<Gauge />}
          value={money(current.averageOrder)}
          {...delta(current.averageOrder, before.averageOrder)}
          trend={report.trend.average}
          trendLabel="Daily average order"
          locale={LOCALE}
        />
        <StatCard
          label="Customers"
          icon={<UsersRound />}
          value={count(current.customers)}
          {...delta(current.customers, before.customers)}
          footer={`${count(report.mix.newCustomers)} new`}
          locale={LOCALE}
        />
        <StatCard
          label="Refund rate"
          icon={<Undo2 />}
          value={percent(current.refundRate)}
          {...delta(current.refundRate, before.refundRate)}
          goodDirection="down"
          footer="Share of orders refunded"
          locale={LOCALE}
        />
      </section>

      <div className="grid gap-4 @5xl/page:grid-cols-3">
        <ComposedChart
          className="@5xl/page:col-span-2"
          title={weekly ? "Revenue by week" : "Revenue by day"}
          titleAs="h2"
          description={
            comparing
              ? "This period against the one before, aligned day by day."
              : "Paid, packing, shipped and delivered orders."
          }
          data={report.chart}
          index="day"
          indexLabel={weekly ? "Week starting" : "Day"}
          indexFormatter={day}
          config={chartConfig}
          valueFormatter={money}
          height={300}
          locale={LOCALE}
        />
        <DonutChart
          title="Revenue by channel"
          titleAs="h2"
          description="Where the period's revenue came from."
          data={report.channels}
          category="channel"
          value="revenue"
          config={channelConfig}
          categoryLabel="Channel"
          valueLabel="Revenue"
          valueFormatter={moneyCompact}
          totalLabel="Revenue"
          height={300}
          locale={LOCALE}
        />
      </div>

      <div className="grid gap-4 @3xl/page:grid-cols-2 @5xl/page:grid-cols-3">
        <BarChart
          title="Orders by weekday"
          titleAs="h2"
          description="Addis Ababa time. Weekends carry the boutiques."
          data={report.byWeekday}
          index="weekday"
          indexLabel="Weekday"
          config={{ orders: { label: "Orders", color: "var(--tb-accent)" } }}
          height={260}
          locale={LOCALE}
        />
        <BarChart
          title="Revenue by collection"
          titleAs="h2"
          description="Line items, before shipping."
          data={collections.map(
            (collection) =>
              report.collections.find((entry) => entry.collection === collection) ?? {
                collection,
                revenue: 0,
                units: 0,
              },
          )}
          index="collection"
          indexLabel="Collection"
          orientation="horizontal"
          config={{ revenue: { label: "Revenue", color: "var(--tb-primary)" } }}
          valueFormatter={money}
          height={260}
          locale={LOCALE}
        />
        <Card className="@3xl/page:col-span-2 @5xl/page:col-span-1">
          <CardHeader>
            <CardTitle as="h2">Top cities</CardTitle>
            <CardDescription>Share of the period's revenue.</CardDescription>
          </CardHeader>
          <CardContent>
            <ol className="grid gap-3.5">
              {report.cities.map((city, index) => {
                const share = cityTotal > 0 ? city.revenue / cityTotal : 0;
                return (
                  <li key={city.city} className="grid gap-1.5">
                    <div className="flex items-baseline justify-between gap-3 text-sm">
                      <span className="flex items-baseline gap-2">
                        <span className="w-4 text-xs text-muted-foreground tabular-nums">
                          {count(index + 1)}
                        </span>
                        <span className="font-medium">{city.city}</span>
                      </span>
                      <span className="tabular-nums">
                        {moneyCompact(city.revenue)}{" "}
                        <span className="text-muted-foreground">· {percent(share, 0)}</span>
                      </span>
                    </div>
                    <span
                      aria-hidden="true"
                      className="ms-6 h-1.5 overflow-hidden rounded-full bg-muted"
                    >
                      <span
                        className={cn(
                          "block h-full rounded-full",
                          index === 0 ? "bg-primary" : "bg-primary/60",
                        )}
                        style={{ width: `${String(share * 100)}%` }}
                      />
                    </span>
                  </li>
                );
              })}
            </ol>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="grid @3xl/page:grid-cols-[1fr_2fr]">
          <div className="grid content-start gap-2 bg-linear-to-br from-primary-soft via-surface to-accent-soft p-6">
            <p className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">
              Customer mix
            </p>
            <h2 className="font-heading text-2xl font-semibold tracking-tight">
              {percent(newShare, 0)} new customers
            </h2>
            <p className="text-sm text-muted-foreground">
              {count(report.mix.newCustomers)} people bought from the atelier for the first time;{" "}
              {count(report.mix.returning)} came back.
            </p>
          </div>
          <div className="grid content-center gap-5 p-6">
            <div
              aria-hidden="true"
              className="flex h-3 gap-0.5 overflow-hidden rounded-full bg-muted"
            >
              <span
                className="h-full rounded-s-full bg-primary"
                style={{ flexGrow: report.mix.newCustomers }}
              />
              <span
                className="h-full rounded-e-full bg-accent"
                style={{ flexGrow: report.mix.returning }}
              />
            </div>
            <dl className="grid gap-4 @lg/page:grid-cols-2">
              {[
                {
                  key: "new",
                  label: "New customers",
                  swatch: "bg-primary",
                  people: report.mix.newCustomers,
                  revenue: report.mix.newRevenue,
                },
                {
                  key: "returning",
                  label: "Returning customers",
                  swatch: "bg-accent",
                  people: report.mix.returning,
                  revenue: report.mix.returningRevenue,
                },
              ].map((entry) => (
                <div key={entry.key} className="grid gap-1">
                  <dt className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span aria-hidden="true" className={cn("size-2.5 rounded-sm", entry.swatch)} />
                    {entry.label}
                  </dt>
                  <dd className="font-heading text-xl font-semibold tabular-nums">
                    {count(entry.people)}
                  </dd>
                  <dd className="text-sm text-muted-foreground tabular-nums">
                    {money(entry.revenue)} revenue,{" "}
                    {money(entry.people > 0 ? entry.revenue / entry.people : 0)} each
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Card>

      <section aria-labelledby="sales-report" className="grid gap-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">
              Report
            </p>
            <h2 id="sales-report" className="font-heading text-xl font-semibold tracking-tight">
              Sales by product
            </h2>
          </div>
          <p className="text-sm text-muted-foreground">{rangeLabel(range)}</p>
        </div>
        <DataTable
          caption={`Sales by product, ${rangeLabel(range)}`}
          hideCaption
          columns={reportColumns}
          data={report.rows}
          getRowId={(row) => row.product.id}
          getRowLabel={(row) => row.product.name}
          searchable
          facets={[
            {
              columnId: "collection",
              title: "Collection",
              options: collections.map((collection) => ({ label: collection, value: collection })),
            },
          ]}
          initialSorting={[{ id: "revenue", desc: true }]}
          columnOrdering
          densityControl
          exportOptions={{ filename: `aksum-sales-${range.from}-to-${range.to}` }}
          pageSize={10}
          pageSizeOptions={[10, 25, 50]}
          locale={LOCALE}
          labels={{
            searchPlaceholder: "Search products…",
            empty: "No products sold in this period.",
          }}
        />
      </section>
    </DashboardPage>
  );
}
