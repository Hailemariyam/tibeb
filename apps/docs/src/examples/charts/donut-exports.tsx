import { DonutChart, type ChartConfig } from "@tibeb-ui/charts";
import { formatNumber } from "@tibeb-ui/utils";

const destinations = [
  { country: "germany", tonnes: 46_800 },
  { country: "saudi", tonnes: 38_900 },
  { country: "usa", tonnes: 31_200 },
  { country: "belgium", tonnes: 22_400 },
  { country: "japan", tonnes: 17_600 },
  { country: "other", tonnes: 64_100 },
];

// Largest first, with the long tail folded into "Other" at the end.
const config = {
  germany: { label: "Germany" },
  saudi: { label: "Saudi Arabia" },
  usa: { label: "United States" },
  belgium: { label: "Belgium" },
  japan: { label: "Japan" },
  other: { label: "Other", color: "var(--tb-muted-foreground)" },
} satisfies ChartConfig;

export default function DonutChartExports() {
  return (
    <DonutChart
      className="w-full"
      title="Where the coffee goes"
      description="Green coffee exports by destination, 2025/26."
      data={destinations}
      category="country"
      value="tonnes"
      categoryLabel="Destination"
      valueLabel="Tonnes"
      config={config}
      valueFormatter={(value) =>
        `${formatNumber(value, { locale: "en-US", notation: "compact", maximumFractionDigits: 1 })} t`
      }
      locale="en-US"
    />
  );
}
