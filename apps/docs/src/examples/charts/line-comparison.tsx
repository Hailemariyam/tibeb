import { LineChart, type ChartConfig } from "@tibeb-ui/charts";
import { formatNumber } from "@tibeb-ui/utils";

const months = [
  { month: "Jan", current: 1_840, previous: 1_510 },
  { month: "Feb", current: 1_920, previous: 1_580 },
  { month: "Mar", current: 2_310, previous: 1_720 },
  { month: "Apr", current: 2_260, previous: 1_690 },
  { month: "May", current: 2_640, previous: 1_850 },
  { month: "Jun", current: 2_980, previous: 2_040 },
  { month: "Jul", current: 3_120, previous: 2_210 },
  { month: "Aug", current: 3_405, previous: 2_330 },
];

// The comparison is dashed and grey, so this year stays the line to read.
const config = {
  current: { label: "2026" },
  previous: { label: "2025", color: "var(--tb-muted-foreground)", dashed: true },
} satisfies ChartConfig;

export default function LineChartComparison() {
  return (
    <LineChart
      className="w-full"
      title="Online orders, this year and last"
      description="Up 46% on 2025 by August, with the gap widening each month."
      data={months}
      index="month"
      indexLabel="Month"
      config={config}
      valueFormatter={(value) => formatNumber(value, { locale: "en-US" })}
      locale="en-US"
    />
  );
}
