import { ComposedChart, DonutChart, type ChartConfig } from "@tibeb-ui/charts";
import { DeltaIndicator } from "@tibeb-ui/data-display";
import {
  AnalyticsPage,
  AnalyticsSection,
  BreakdownList,
  createPeriod,
  formatRange,
  isoDate,
  type AnalyticsPeriod,
} from "@tibeb-ui/pages";
import { createColumnHelper, DataTable, downloadFile, toCsv } from "@tibeb-ui/tables";
import { Banknote, CalendarClock, FileText, Mail, ReceiptText, TriangleAlert } from "lucide-react";
import { LinkProvider } from "@tibeb-ui/ui";
import { useRef, useState } from "react";
import {
  collectionsReport,
  DATA_START,
  fetchCollectionsReport,
  paymentMethods,
  TODAY,
  type CollectionsReport,
  type CustomerRow,
} from "./kuraz-collections.js";
import { PreviewLink, wait } from "../website/kuraz-content";

const LOCALE = "en-US";
const birr = (value: number) =>
  new Intl.NumberFormat(LOCALE, {
    style: "currency",
    currency: "ETB",
    maximumFractionDigits: 0,
  }).format(value);
const birrCompact = (value: number) =>
  new Intl.NumberFormat(LOCALE, {
    style: "currency",
    currency: "ETB",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
const percent = (value: number) => `${(value * 100).toFixed(1)}%`;
const shortDay = (value: unknown) =>
  new Date(`${String(value)}T00:00:00`).toLocaleDateString(LOCALE, {
    month: "short",
    day: "numeric",
  });

const column = createColumnHelper<CustomerRow>();
const customerColumns = [
  column.accessor("customer", { header: "Customer", enableHiding: false }),
  column.accessor("invoices", {
    header: "Invoices",
    meta: { align: "end" },
    cell: (info) => <span className="tabular-nums">{info.getValue().toLocaleString(LOCALE)}</span>,
  }),
  column.accessor("collected", {
    header: "Collected",
    meta: { align: "end" },
    cell: (info) => <span className="font-medium tabular-nums">{birr(info.getValue())}</span>,
  }),
  column.accessor("change", {
    header: "Change",
    meta: { align: "end" },
    // Customers without a comparison sort below every change.
    sortingFn: (a, b) =>
      (a.original.change ?? Number.NEGATIVE_INFINITY) -
      (b.original.change ?? Number.NEGATIVE_INFINITY),
    cell: (info) => {
      const change = info.getValue();
      return change === null ? (
        <span className="text-muted-foreground">—</span>
      ) : (
        <DeltaIndicator size="sm" value={change} locale={LOCALE} />
      );
    },
  }),
  column.accessor("daysToPay", {
    header: "Days to pay",
    meta: { align: "end" },
    cell: (info) => <span className="tabular-nums">{info.getValue()}</span>,
  }),
];

const methodConfig = Object.fromEntries(
  paymentMethods.map((method) => [method, { label: method }]),
) satisfies ChartConfig;

function exportCsv(report: CollectionsReport, period: AnalyticsPeriod) {
  const rows = report.customers.map((row) => [
    row.customer,
    row.invoices,
    row.collected,
    row.change === null ? "" : row.change.toFixed(3),
    row.daysToPay,
  ]);
  downloadFile(
    `collections-${isoDate(period.range.from)}-to-${isoDate(period.range.to)}.csv`,
    toCsv([["Customer", "Invoices", "Collected (ETB)", "Change", "Days to pay"], ...rows]),
    "text/csv",
  );
  return `Downloaded the report for ${formatRange(period.range, LOCALE)}.`;
}

export default function KurazCollections() {
  const [period, setPeriod] = useState(() => createPeriod("30d", TODAY));
  // The first report is ready at once; later ones come from the (pretend) API.
  const [report, setReport] = useState(() => collectionsReport(period));
  const [updating, setUpdating] = useState(false);
  const [updatedAt, setUpdatedAt] = useState(() => new Date());
  const latest = useRef(0);

  async function load(next: AnalyticsPeriod) {
    // Only the newest request may update the page, however the responses arrive.
    const request = ++latest.current;
    setUpdating(true);
    const data = await fetchCollectionsReport(next);
    if (request !== latest.current) return;
    setReport(data);
    setUpdatedAt(new Date());
    setUpdating(false);
  }

  const { current, previous } = report;
  const comparing = report.period.comparison !== "none";
  const previousName =
    report.period.comparison === "year" ? "Same period last year" : "Previous period";
  const chartConfig: ChartConfig = comparing
    ? {
        collected: { label: "This period", type: "area", color: "var(--tb-primary)" },
        previous: {
          label: previousName,
          type: "line",
          color: "var(--tb-muted-foreground)",
          dashed: true,
        },
      }
    : { collected: { label: "Collected", type: "area", color: "var(--tb-primary)" } };

  return (
    <LinkProvider linkComponent={PreviewLink}>
      <AnalyticsPage
        title="Collections"
        description="How much customers paid, how fast, and how."
        breadcrumbs={[
          { label: "Kuraz", href: "/" },
          { label: "Reports", href: "/reports" },
          { label: "Collections" },
        ]}
        today={TODAY}
        minDate={DATA_START}
        period={period}
        onPeriodChange={(next) => {
          setPeriod(next);
          void load(next);
        }}
        updating={updating}
        updatedAt={updatedAt}
        onRefresh={() => load(period)}
        metrics={[
          {
            id: "collected",
            label: "Collected",
            icon: <Banknote />,
            value: current.collected,
            previous: previous?.collected,
            format: birrCompact,
            trend: report.trend,
            trendLabel: "Collected per day across the period",
            footer: birr(current.collected),
          },
          {
            id: "invoices",
            label: "Invoices paid",
            icon: <ReceiptText />,
            value: current.invoices,
            previous: previous?.invoices,
          },
          {
            id: "days",
            label: "Days to get paid",
            icon: <CalendarClock />,
            value: current.daysToPay,
            previous: previous?.daysToPay,
            format: (value) => value.toFixed(1),
            goodDirection: "down",
            footer: "Average from invoice to payment",
          },
          {
            id: "overdue",
            label: "Overdue invoices",
            icon: <TriangleAlert />,
            value: current.overdueRate,
            previous: previous?.overdueRate,
            format: percent,
            change: "absolute",
            formatChange: (difference) => {
              // Round first, so a tiny change reads "0.0 pts" instead of "-0.0 pts".
              const points = Math.round(difference * 1000) / 10;
              return `${points > 0 ? "+" : points < 0 ? "-" : ""}${Math.abs(points).toFixed(1)} pts`;
            },
            goodDirection: "down",
            footer: "Share of invoices paid late",
          },
        ]}
        insights={report.insights}
        exportActions={[
          {
            id: "csv",
            label: "Download CSV",
            icon: <FileText />,
            onExport: (exported) => exportCsv(report, exported),
          },
          {
            id: "email",
            label: "Email PDF report",
            icon: <Mail />,
            onExport: async () => {
              await wait(600);
              return "The PDF report is on its way to your inbox.";
            },
          },
        ]}
        locale={LOCALE}
      >
        <ComposedChart
          title="Collected so far"
          titleAs="h2"
          description={
            comparing
              ? `The running total through the period, against the ${previousName.toLowerCase()} at the same point.`
              : "The running total through the period."
          }
          data={report.series}
          index="day"
          indexLabel={report.weekly ? "Week starting" : "Day"}
          indexFormatter={shortDay}
          config={chartConfig}
          valueFormatter={birrCompact}
          height={280}
          locale={LOCALE}
        />
        <div className="grid grid-cols-1 gap-4 @3xl/page:grid-cols-2">
          <DonutChart
            title="Payment methods"
            titleAs="h2"
            description="Share of the amount collected."
            data={report.methods}
            category="method"
            value="collected"
            config={methodConfig}
            categoryLabel="Method"
            valueLabel="Collected"
            valueFormatter={birrCompact}
            totalLabel="Collected"
            height={240}
            locale={LOCALE}
          />
          <BreakdownList
            title="Collected by city"
            description={
              comparing ? `Changes are against the ${previousName.toLowerCase()}.` : undefined
            }
            items={report.cities}
            format={birrCompact}
            limit={5}
            locale={LOCALE}
          />
        </div>
        <AnalyticsSection title="Top customers" description="Who paid the most in the period.">
          <DataTable
            caption="Top customers"
            hideCaption
            columns={customerColumns}
            data={report.customers}
            getRowId={(row) => row.customer}
            searchable={false}
            initialSorting={[{ id: "collected", desc: true }]}
            pagination={false}
            columnVisibility={false}
            locale={LOCALE}
          />
        </AnalyticsSection>
      </AnalyticsPage>
    </LinkProvider>
  );
}
