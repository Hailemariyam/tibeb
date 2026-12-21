import { BarChart, ComposedChart, DonutChart } from "@tibeb-ui/charts";
import { DashboardLink, DashboardPage } from "@tibeb-ui/dashboard";
import { StatCard } from "@tibeb-ui/data-display";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  SegmentedControl,
} from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import {
  ArrowUpRight,
  Boxes,
  CircleDollarSign,
  PackageCheck,
  Receipt,
  ShoppingBag,
  UserPlus,
  Users,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { OrderStatusBadge } from "../components/status.js";
import { ProductSwatch } from "../components/swatch.js";
import {
  change,
  dailySeries,
  isRevenue,
  kpis,
  lastDays,
  previousRange,
  revenueByChannel,
  revenueByCity,
  revenueByCollection,
  topProducts,
  weeklySeries,
} from "../data/metrics.js";
import {
  count,
  day,
  greeting,
  LOCALE,
  money,
  moneyCompact,
  percent,
  timeAgo,
} from "../lib/format.js";
import { salesChannels } from "../data/types.js";
import { useAdminStore } from "../state/store.js";

const channelConfig = Object.fromEntries(
  salesChannels.map((channel) => [channel, { label: channel }]),
);

const periods = [
  { value: "7", label: "7D", ariaLabel: "Last 7 days" },
  { value: "30", label: "30D", ariaLabel: "Last 30 days" },
  { value: "90", label: "90D", ariaLabel: "Last 90 days" },
] as const;
type Period = (typeof periods)[number]["value"];

/** The small uppercase label above a section, in the atelier's style. */
function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        "text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase",
        className,
      )}
    >
      {children}
    </p>
  );
}

function QuickAction({
  href,
  icon,
  children,
}: {
  href: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <DashboardLink
      href={href}
      className="inline-flex h-control-sm items-center gap-2 rounded-md border border-primary/25 bg-surface/80 px-3 text-sm font-medium shadow-xs backdrop-blur outline-none transition-colors hover:border-primary/50 hover:bg-surface focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring [&_svg]:size-4 [&_svg]:text-primary"
    >
      {icon}
      {children}
    </DashboardLink>
  );
}

/**
 * The overview: how the atelier is doing in the chosen period, what sells, where, and the
 * latest orders. Everything compares with the period just before.
 */
export function OverviewPage() {
  const { dataset, now, me, products } = useAdminStore();
  const [period, setPeriod] = useState<Period>("30");
  const days = Number(period);
  const range = lastDays(now, days);
  const previous = previousRange(range);
  const current = kpis(dataset.orders, range);
  const before = kpis(dataset.orders, previous);

  const daily = dailySeries(dataset.orders, range);
  const previousDaily = dailySeries(dataset.orders, previous);
  const series = days > 30 ? weeklySeries(daily) : daily;
  const trend = (key: "revenue" | "orders") => series.map((point) => point[key]);
  const averageTrend = series.map((point) => (point.orders > 0 ? point.revenue / point.orders : 0));
  const revenueSeries = daily.map((point, index) => ({
    day: point.day,
    revenue: point.revenue,
    previous: previousDaily[index]?.revenue ?? 0,
  }));
  const chartData = days > 30 ? weeklyPairs(revenueSeries) : revenueSeries;

  const channels = revenueByChannel(dataset.orders, range);
  const collections = revenueByCollection(dataset.orders, dataset.products, range);
  const cities = revenueByCity(dataset.orders, range, 5);
  const cityTotal = cities.reduce((sum, city) => sum + city.revenue, 0);
  const top = topProducts(dataset.orders, products, range, 5);
  const topRevenue = top[0]?.revenue ?? 1;
  const recent = dataset.orders.slice(0, 6);
  const newCustomers = dataset.customers.filter(
    (customer) => customer.joinedAt.slice(0, 10) >= range.from,
  ).length;
  const todayKey = now.toISOString().slice(0, 10);
  const today = dataset.orders.filter(
    (order) => order.placedAt.slice(0, 10) === todayKey && isRevenue(order),
  );
  const periodLabel = periods.find((option) => option.value === period)!.ariaLabel.toLowerCase();

  return (
    <DashboardPage
      title="Overview"
      description={`How Aksum Atelier is doing in the ${periodLabel}, compared with the ${String(days)} days before.`}
      actions={
        <SegmentedControl
          aria-label="Period"
          value={period}
          onValueChange={setPeriod}
          options={periods}
        />
      }
    >
      {/* The welcome band: a greeting, today's numbers and the most common next steps. */}
      <section
        aria-labelledby="overview-welcome"
        className="relative isolate overflow-hidden rounded-2xl border bg-linear-to-br from-primary-soft via-surface to-accent-soft p-6 @3xl/page:p-8"
      >
        <div
          aria-hidden="true"
          className="absolute inset-y-0 end-0 -z-10 w-2/3 opacity-60 [background-image:radial-gradient(circle_at_center,var(--tb-primary)_1px,transparent_1.5px)] [background-size:18px_18px] [mask-image:linear-gradient(to_left,black,transparent)] rtl:[mask-image:linear-gradient(to_right,black,transparent)]"
        />
        <div className="grid gap-6 @3xl/page:grid-cols-[1fr_auto] @3xl/page:items-end">
          <div className="grid gap-2">
            <Eyebrow>{greeting(now)}</Eyebrow>
            <h2
              id="overview-welcome"
              className="font-heading text-2xl font-semibold tracking-tight @3xl/page:text-3xl"
            >
              Welcome back, {me.name.split(" ")[0]}
            </h2>
            <p className="max-w-xl text-sm text-muted-foreground">
              {count(today.length)} orders so far today worth {money(sumTotals(today))}. Revenue in
              the {periodLabel} is {money(current.revenue)},{" "}
              <span className="font-medium text-foreground">
                {formatChange(change(current.revenue, before.revenue))}
              </span>{" "}
              on the period before.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <QuickAction href="/fulfillment" icon={<PackageCheck aria-hidden="true" />}>
              Pack orders
            </QuickAction>
            <QuickAction href="/products?new" icon={<Boxes aria-hidden="true" />}>
              Add product
            </QuickAction>
            <QuickAction href="/team?invite" icon={<UserPlus aria-hidden="true" />}>
              Invite
            </QuickAction>
          </div>
        </div>
      </section>

      <section
        aria-label="Key figures"
        className="grid grid-cols-1 gap-4 @lg/page:grid-cols-2 @4xl/page:grid-cols-4"
      >
        <StatCard
          label="Revenue"
          icon={<CircleDollarSign />}
          value={moneyCompact(current.revenue)}
          delta={{ value: change(current.revenue, before.revenue), label: "vs previous period" }}
          trend={trend("revenue")}
          trendLabel={`Revenue by ${days > 30 ? "week" : "day"}`}
          locale={LOCALE}
        />
        <StatCard
          label="Orders"
          icon={<ShoppingBag />}
          value={count(current.orders)}
          delta={{ value: change(current.orders, before.orders), label: "vs previous period" }}
          trend={trend("orders")}
          trendLabel={`Orders by ${days > 30 ? "week" : "day"}`}
          locale={LOCALE}
        />
        <StatCard
          label="Average order"
          icon={<Receipt />}
          value={money(current.averageOrder)}
          delta={{
            value: change(current.averageOrder, before.averageOrder),
            label: "vs previous period",
          }}
          trend={averageTrend}
          trendLabel={`Average order by ${days > 30 ? "week" : "day"}`}
          locale={LOCALE}
        />
        <StatCard
          label="Customers"
          icon={<Users />}
          value={count(current.customers)}
          delta={{
            value: change(current.customers, before.customers),
            label: "vs previous period",
          }}
          footer={`${count(newCustomers)} joined in this period`}
          locale={LOCALE}
        />
      </section>

      <div className="grid grid-cols-1 gap-4 @4xl/page:grid-cols-5">
        <ComposedChart
          className="@4xl/page:col-span-3"
          title="Revenue"
          titleAs="h2"
          description={`By ${days > 30 ? "week" : "day"}, with the previous ${String(days)} days for comparison.`}
          data={chartData}
          index="day"
          indexLabel={days > 30 ? "Week starting" : "Day"}
          indexFormatter={day}
          // The brand color for this period; the previous one recedes as a quiet dashed line.
          config={{
            revenue: { label: "This period", type: "area", color: "var(--tb-primary)" },
            previous: {
              label: "Previous period",
              type: "line",
              color: "var(--tb-muted-foreground)",
              dashed: true,
            },
          }}
          valueFormatter={(value) => moneyCompact(value)}
          height={280}
          locale={LOCALE}
        />
        <DonutChart
          className="@4xl/page:col-span-2"
          title="Revenue by channel"
          titleAs="h2"
          description="Where this period's revenue came from."
          data={channels}
          category="channel"
          value="revenue"
          // Fixed order, so each channel keeps its color whatever its rank.
          config={channelConfig}
          categoryLabel="Channel"
          valueLabel="Revenue"
          valueFormatter={(value) => money(value)}
          totalLabel="Total"
          height={280}
          locale={LOCALE}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 @4xl/page:grid-cols-5">
        <Card className="@4xl/page:col-span-3">
          <CardHeader>
            <CardTitle as="h2">Best sellers</CardTitle>
            <CardDescription>
              The five products that earned the most in this period.
            </CardDescription>
            <CardAction>
              <DashboardLink
                href="/products"
                className="inline-flex items-center gap-1 rounded-sm text-sm font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
              >
                All products
                <ArrowUpRight aria-hidden="true" className="size-4 rtl:-scale-x-100" />
              </DashboardLink>
            </CardAction>
          </CardHeader>
          <CardContent>
            <ol className="grid gap-4">
              {top.map(({ product, revenue, units }, index) => (
                <li key={product.id} className="flex items-center gap-4">
                  <span className="w-4 text-sm font-medium text-muted-foreground tabular-nums">
                    {index + 1}
                  </span>
                  <ProductSwatch
                    hue={product.hue}
                    collection={product.collection}
                    className="size-11 rounded-lg"
                  />
                  <div className="grid min-w-0 flex-1 gap-1.5">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="truncate text-sm font-medium">{product.name}</p>
                      <p className="shrink-0 text-sm font-medium tabular-nums">{money(revenue)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted"
                      >
                        <span
                          className="block h-full rounded-full bg-primary"
                          style={{ width: `${String((revenue / topRevenue) * 100)}%` }}
                        />
                      </span>
                      <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                        {product.collection} · {count(units)} sold
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
        <BarChart
          className="@4xl/page:col-span-2"
          title="Revenue by collection"
          titleAs="h2"
          description="Line revenue before shipping."
          data={collections}
          index="collection"
          indexLabel="Collection"
          config={{ revenue: { label: "Revenue", color: "var(--tb-primary)" } }}
          orientation="horizontal"
          valueFormatter={(value) => moneyCompact(value)}
          height={280}
          locale={LOCALE}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 @4xl/page:grid-cols-5">
        <Card className="@4xl/page:col-span-3">
          <CardHeader>
            <CardTitle as="h2">Latest orders</CardTitle>
            <CardDescription>Placed most recently, across every channel.</CardDescription>
            <CardAction>
              <DashboardLink
                href="/orders"
                className="inline-flex items-center gap-1 rounded-sm text-sm font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
              >
                All orders
                <ArrowUpRight aria-hidden="true" className="size-4 rtl:-scale-x-100" />
              </DashboardLink>
            </CardAction>
          </CardHeader>
          <CardContent className="px-0">
            <ul className="divide-y">
              {recent.map((order) => (
                <li
                  key={order.id}
                  className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-6 py-3 @xl/page:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto_auto]"
                >
                  <div className="grid min-w-0">
                    <DashboardLink
                      href={`/orders/${order.id}`}
                      className="w-fit rounded-sm text-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
                    >
                      {order.id}
                    </DashboardLink>
                    <span className="truncate text-xs text-muted-foreground">
                      {order.customerName} · {order.city}
                    </span>
                  </div>
                  <span className="text-xs text-muted-foreground @max-xl/page:hidden">
                    {order.channel} · {timeAgo(order.placedAt, now)}
                  </span>
                  <OrderStatusBadge status={order.status} className="@max-xl/page:order-last" />
                  <span className="text-end text-sm font-medium tabular-nums">
                    {money(order.total)}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
        <Card className="@4xl/page:col-span-2">
          <CardHeader>
            <CardTitle as="h2">Top cities</CardTitle>
            <CardDescription>Share of revenue among the five biggest.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="grid gap-4">
              {cities.map((city) => {
                const share = cityTotal > 0 ? city.revenue / cityTotal : 0;
                return (
                  <li key={city.city} className="grid gap-1.5">
                    <div className="flex items-baseline justify-between gap-3 text-sm">
                      <span className="font-medium">{city.city}</span>
                      <span className="tabular-nums">
                        {money(city.revenue)}{" "}
                        <span className="text-muted-foreground">· {percent(share, 0)}</span>
                      </span>
                    </div>
                    <span
                      aria-hidden="true"
                      className="h-1.5 overflow-hidden rounded-full bg-muted"
                    >
                      <span
                        className="block h-full rounded-full bg-accent"
                        style={{ width: `${String(share * 100)}%` }}
                      />
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {count(city.orders)} orders
                    </span>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>
      </div>
    </DashboardPage>
  );
}

function sumTotals(orders: ReadonlyArray<{ total: number }>): number {
  return orders.reduce((sum, order) => sum + order.total, 0);
}

function formatChange(value: number): string {
  const sign = value > 0 ? "up " : value < 0 ? "down " : "";
  return value === 0 ? "level" : `${sign}${percent(Math.abs(value))}`;
}

/** Weekly totals of the current and previous series, for long periods. */
function weeklyPairs(points: ReadonlyArray<{ day: string; revenue: number; previous: number }>) {
  const weeks: Array<{ day: string; revenue: number; previous: number }> = [];
  points.forEach((point, index) => {
    if (index % 7 === 0) weeks.push({ day: point.day, revenue: 0, previous: 0 });
    const week = weeks[weeks.length - 1]!;
    week.revenue += point.revenue;
    week.previous += point.previous;
  });
  return weeks;
}
