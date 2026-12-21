import { AreaChart, type ChartConfig } from "@tibeb-ui/charts";
import { SegmentedControl } from "@tibeb-ui/ui";
import { formatDate } from "@tibeb-ui/utils";
import { useState } from "react";

// The same pseudo-random wobble (−0.5 to 0.5) on every load, so the demo data never changes.
const wobble = (seed: number) => {
  const x = Math.sin(seed * 12.9898) * 43_758.5453;
  return x - Math.floor(x) - 0.5;
};

// Daily orders at a Bole coffee roastery, 1 September to 29 November 2026 (illustrative).
const days = Array.from({ length: 90 }, (_, day) => {
  const date = new Date(Date.UTC(2026, 8, 1 + day));
  const weekend = date.getUTCDay() === 0 || date.getUTCDay() === 6;
  return {
    date: date.toISOString().slice(0, 10),
    online: Math.round(58 + day * 0.75 + 30 * wobble(day) + (weekend ? 12 : 0)),
    store: Math.round(104 + day * 0.3 + 36 * wobble(day + 90) + (weekend ? 30 : 0)),
  };
});

const config = {
  store: { label: "In store" },
  online: { label: "Online" },
} satisfies ChartConfig;

const ranges = [
  { value: "7", label: "7 days" },
  { value: "30", label: "30 days" },
  { value: "90", label: "90 days" },
];

const shortDate = (value: unknown) =>
  formatDate(String(value), { locale: "en-US", month: "short", day: "numeric", timeZone: "UTC" });

export default function AreaChartInteractive() {
  const [range, setRange] = useState("30");
  return (
    <AreaChart
      className="w-full"
      title="Orders by channel"
      description="Daily orders at the Bole roastery. Online orders grew twice as fast as in-store."
      data={days.slice(-Number(range))}
      index="date"
      indexLabel="Day"
      indexFormatter={shortDate}
      config={config}
      stacked
      actions={
        <SegmentedControl
          size="sm"
          aria-label="Period"
          options={ranges}
          value={range}
          onValueChange={setRange}
        />
      }
      locale="en-US"
    />
  );
}
