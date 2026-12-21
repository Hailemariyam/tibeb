import { ComposedChart, type ChartConfig } from "@tibeb-ui/charts";
import { formatCurrency } from "@tibeb-ui/utils";

const months = [
  { month: "Jan", revenue: 2_890_000, plan: 2_700_000 },
  { month: "Feb", revenue: 2_655_000, plan: 2_800_000 },
  { month: "Mar", revenue: 2_930_000, plan: 2_900_000 },
  { month: "Apr", revenue: 3_120_000, plan: 3_000_000 },
  { month: "May", revenue: 3_298_000, plan: 3_100_000 },
  { month: "Jun", revenue: 3_475_000, plan: 3_200_000 },
];

// Bars for what happened, a dashed line for what was planned: one axis, one unit.
const config = {
  revenue: { label: "Revenue", type: "bar" },
  plan: { label: "Plan", type: "line", dashed: true, color: "var(--tb-muted-foreground)" },
} satisfies ChartConfig;

export default function ComposedChartTarget() {
  return (
    <ComposedChart
      className="w-full"
      title="Revenue against plan"
      description="Ahead of plan in five of six months."
      data={months}
      index="month"
      indexLabel="Month"
      config={config}
      valueFormatter={(value) =>
        formatCurrency(value, "ETB", {
          locale: "en-US",
          notation: "compact",
          maximumFractionDigits: 2,
        })
      }
      locale="en-US"
    />
  );
}
