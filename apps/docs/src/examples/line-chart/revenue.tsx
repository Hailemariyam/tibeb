import { LineChart, type ChartConfig } from "@tibeb-ui/charts";
import { formatCurrency } from "@tibeb-ui/utils";

// Monthly figures for a coffee exporter, July 2025 to June 2026 (the Ethiopian fiscal year).
const months = [
  { month: "Jul", revenue: 1_820_000, expenses: 1_415_000 },
  { month: "Aug", revenue: 1_964_000, expenses: 1_502_000 },
  { month: "Sep", revenue: 2_149_000, expenses: 1_498_000 },
  { month: "Oct", revenue: 2_382_500, expenses: 1_623_000 },
  { month: "Nov", revenue: 2_710_000, expenses: 1_688_500 },
  { month: "Dec", revenue: 3_045_000, expenses: 1_802_000 },
  { month: "Jan", revenue: 2_890_000, expenses: 1_765_000 },
  { month: "Feb", revenue: 2_655_000, expenses: 1_701_000 },
  { month: "Mar", revenue: 2_930_500, expenses: 1_744_000 },
  { month: "Apr", revenue: 3_120_000, expenses: 1_812_500 },
  { month: "May", revenue: 3_298_000, expenses: 1_860_000 },
  { month: "Jun", revenue: 3_475_000, expenses: 1_905_000 },
];

const config = {
  revenue: { label: "Revenue" },
  expenses: { label: "Expenses" },
} satisfies ChartConfig;

const birr = (value: number) =>
  formatCurrency(value, "ETB", { locale: "en-US", maximumFractionDigits: 0 });

export default function LineChartRevenue() {
  return (
    <LineChart
      className="w-full"
      title="Revenue and expenses, fiscal year 2018 E.C."
      description="Revenue passed the ETB 3M monthly target in December and stayed above it from April."
      data={months}
      index="month"
      indexLabel="Month"
      config={config}
      valueFormatter={birr}
      referenceLines={[{ value: 3_000_000, label: "Target", labelPosition: "start" }]}
      endLabels
      locale="en-US"
    />
  );
}
