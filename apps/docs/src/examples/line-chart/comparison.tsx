import { LineChart, type ChartConfig } from "@tibeb-ui/charts";

// Remittances received through a bank's mobile wallet, by Ethiopian month, in millions of birr.
const months = [
  { month: "Meskerem", current: 412, previous: 351 },
  { month: "Tikimt", current: 398, previous: 362 },
  { month: "Hidar", current: 441, previous: 370 },
  { month: "Tahsas", current: 526, previous: 448 },
  { month: "Tir", current: 489, previous: 433 },
  { month: "Yekatit", current: 503, previous: 409 },
];

const config = {
  current: { label: "2019 E.C." },
  // Dashed and grey: last year reads as the comparison, in the legend and tooltip too.
  previous: { label: "2018 E.C.", color: "var(--tb-muted-foreground)", dashed: true },
} satisfies ChartConfig;

export default function LineChartComparison() {
  return (
    <LineChart
      className="w-full"
      title="Remittance inflows, first half of the year"
      description="Millions of birr received through the mobile wallet, against the same months last year."
      data={months}
      index="month"
      indexLabel="Month"
      config={config}
      valueFormatter={(value) => `ETB ${value}M`}
      dots
      height={260}
      footer="Up 17% on last year, with the usual peak at Tahsas when families send money home for Genna."
      locale="en-US"
    />
  );
}
