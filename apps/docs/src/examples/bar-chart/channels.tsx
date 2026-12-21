import { BarChart, type ChartConfig } from "@tibeb-ui/charts";
import { SegmentedControl } from "@tibeb-ui/ui";
import { formatCurrency } from "@tibeb-ui/utils";
import { useState } from "react";

const quarters = [
  { quarter: "Q1", telebirr: 4_120_000, cbe: 2_890_000, card: 1_240_000 },
  { quarter: "Q2", telebirr: 4_860_000, cbe: 3_015_000, card: 1_385_000 },
  { quarter: "Q3", telebirr: 5_430_000, cbe: 3_240_000, card: 1_502_000 },
  { quarter: "Q4", telebirr: 6_210_000, cbe: 3_388_000, card: 1_694_000 },
];

const config = {
  telebirr: { label: "telebirr" },
  cbe: { label: "CBE Birr" },
  card: { label: "Card" },
} satisfies ChartConfig;

const layouts = [
  { value: "grouped", label: "Grouped" },
  { value: "stacked", label: "Stacked" },
] as const;

export default function BarChartChannels() {
  const [layout, setLayout] = useState<"grouped" | "stacked">("grouped");
  return (
    <BarChart
      className="w-full"
      title="Collections by payment channel, 2026"
      description="Grouped bars compare channels; stacked bars show each quarter's total."
      actions={
        <SegmentedControl
          aria-label="Bar layout"
          size="sm"
          options={layouts}
          value={layout}
          onValueChange={setLayout}
        />
      }
      data={quarters}
      index="quarter"
      indexLabel="Quarter"
      config={config}
      stacked={layout === "stacked"}
      valueFormatter={(value) =>
        formatCurrency(value, "ETB", { locale: "en-US", maximumFractionDigits: 0 })
      }
      footer="Collections grew 37% from Q1 to Q4, and telebirr brought 69% of that growth."
      locale="en-US"
    />
  );
}
