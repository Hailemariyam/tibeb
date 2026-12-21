import { BarChart } from "@tibeb-ui/charts";
import { formatNumber } from "@tibeb-ui/utils";

// Sorted from largest to smallest, so the columns read as a ranking.
const origins = [
  { origin: "Sidama", tonnes: 61_200 },
  { origin: "Guji", tonnes: 48_750 },
  { origin: "Jimma", tonnes: 41_300 },
  { origin: "Gedeo", tonnes: 33_900 },
  { origin: "Harar", tonnes: 14_800 },
];

const tonnes = (value: number) =>
  formatNumber(value, { locale: "en-US", notation: "compact", maximumFractionDigits: 1 });

export default function BarChartRegions() {
  return (
    <BarChart
      className="w-full"
      title="Coffee exports by origin"
      description="Tonnes of green coffee, 2025/26 harvest."
      data={origins}
      index="origin"
      indexLabel="Origin"
      config={{ tonnes: { label: "Tonnes exported" } }}
      valueLabels
      valueFormatter={tonnes}
      height={320}
      locale="en-US"
    />
  );
}
