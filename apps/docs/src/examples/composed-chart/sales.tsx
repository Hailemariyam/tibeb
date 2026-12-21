import { ComposedChart, type ChartConfig } from "@tibeb-ui/charts";

// Bags of coffee shipped each week, with the four-week average. Both share one axis.
const weeks = [
  { week: "W1", shipped: 1_240, average: 1_240 },
  { week: "W2", shipped: 1_380, average: 1_310 },
  { week: "W3", shipped: 1_125, average: 1_248 },
  { week: "W4", shipped: 1_490, average: 1_309 },
  { week: "W5", shipped: 1_610, average: 1_401 },
  { week: "W6", shipped: 1_545, average: 1_443 },
  { week: "W7", shipped: 1_720, average: 1_591 },
  { week: "W8", shipped: 1_805, average: 1_670 },
];

const config = {
  shipped: { label: "Bags shipped", type: "bar" },
  average: { label: "4-week average", type: "line" },
} satisfies ChartConfig;

export default function ComposedChartSales() {
  return (
    <ComposedChart
      className="w-full"
      title="Weekly coffee shipments"
      description="Bags of 60 kg shipped from the Addis Ababa warehouse."
      data={weeks}
      index="week"
      indexLabel="Week"
      config={config}
      referenceLines={[{ value: 1_500, label: "Contract minimum", labelPosition: "start" }]}
      footer="Above the contract minimum for four weeks running; the average crossed it in week 7."
      locale="en-US"
    />
  );
}
