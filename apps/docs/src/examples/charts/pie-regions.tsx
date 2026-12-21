import { PieChart, type ChartConfig } from "@tibeb-ui/charts";
import { formatNumber } from "@tibeb-ui/utils";

const regions = [
  { region: "oromia", farms: 2_480_000 },
  { region: "sidama", farms: 720_000 },
  { region: "southWest", farms: 440_000 },
  { region: "amhara", farms: 160_000 },
  { region: "other", farms: 200_000 },
];

const config = {
  oromia: { label: "Oromia" },
  sidama: { label: "Sidama" },
  southWest: { label: "South West" },
  amhara: { label: "Amhara" },
  other: { label: "Other", color: "var(--tb-muted-foreground)" },
} satisfies ChartConfig;

export default function PieChartRegions() {
  return (
    <PieChart
      className="w-full"
      title="Coffee farms by region"
      description="Smallholder farms registered with the cooperative union."
      data={regions}
      category="region"
      value="farms"
      categoryLabel="Region"
      valueLabel="Farms"
      config={config}
      valueFormatter={(value) =>
        formatNumber(value, { locale: "en-US", notation: "compact", maximumFractionDigits: 2 })
      }
      locale="en-US"
    />
  );
}
