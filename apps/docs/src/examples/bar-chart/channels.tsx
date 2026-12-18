import { BarChart, type ChartConfig } from "@tibeb-ui/charts";
import { Label, Switch } from "@tibeb-ui/ui";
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

export default function BarChartChannels() {
  const [stacked, setStacked] = useState(false);
  return (
    <div className="grid w-full gap-4">
      <div className="flex items-center gap-2">
        <Switch id="channels-stacked" checked={stacked} onCheckedChange={setStacked} />
        <Label htmlFor="channels-stacked">Stack to show the total</Label>
      </div>
      <BarChart
        title="Collections by payment channel, 2026"
        data={quarters}
        index="quarter"
        indexLabel="Quarter"
        config={config}
        stacked={stacked}
        valueFormatter={(value) =>
          formatCurrency(value, "ETB", { locale: "en-US", maximumFractionDigits: 0 })
        }
        locale="en-US"
      />
    </div>
  );
}
