import { BarChart, SeriesKey, chartColor, type ChartConfig } from "@tibeb-ui/charts";
import { ToggleGroup, ToggleGroupItem } from "@tibeb-ui/ui";
import { formatCurrency } from "@tibeb-ui/utils";
import { useState } from "react";

const months = [
  { month: "Jan", beans: 412_000, ground: 268_000, gear: 96_000, cafe: 184_000 },
  { month: "Feb", beans: 398_000, ground: 251_000, gear: 88_000, cafe: 176_000 },
  { month: "Mar", beans: 455_000, ground: 287_000, gear: 121_000, cafe: 203_000 },
  { month: "Apr", beans: 489_000, ground: 302_000, gear: 109_000, cafe: 219_000 },
  { month: "May", beans: 521_000, ground: 318_000, gear: 134_000, cafe: 238_000 },
  { month: "Jun", beans: 566_000, ground: 331_000, gear: 152_000, cafe: 247_000 },
];

// Each line keeps its own color, so hiding one never repaints the others.
const lines = {
  beans: { label: "Whole beans", color: 1 },
  ground: { label: "Ground coffee", color: 2 },
  gear: { label: "Brewing gear", color: 3 },
  cafe: { label: "Café", color: 4 },
} satisfies ChartConfig;

type Line = keyof typeof lines;

const birr = (value: number) =>
  formatCurrency(value, "ETB", { locale: "en-US", notation: "compact", maximumFractionDigits: 1 });

export default function BarChartInteractive() {
  const [shown, setShown] = useState<string[]>(Object.keys(lines));
  const config = Object.fromEntries(
    Object.entries(lines).filter(([key]) => shown.includes(key)),
  ) satisfies ChartConfig;
  return (
    <BarChart
      className="w-full"
      title="Revenue by product line"
      description="First half of 2026. Choose the lines to stack."
      data={months}
      index="month"
      indexLabel="Month"
      config={config}
      stacked
      legend={false}
      valueFormatter={birr}
      actions={
        <ToggleGroup
          type="multiple"
          variant="outline"
          size="sm"
          spacing={1}
          aria-label="Product lines"
          value={shown}
          // Keep at least one line on the chart.
          onValueChange={(next: string[]) => next.length > 0 && setShown(next)}
          className="flex-wrap"
        >
          {(Object.keys(lines) as Line[]).map((key) => (
            <ToggleGroupItem key={key} value={key} className="gap-1.5 text-xs">
              <SeriesKey color={chartColor(lines[key].color)} shape="square" />
              {lines[key].label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      }
      locale="en-US"
    />
  );
}
