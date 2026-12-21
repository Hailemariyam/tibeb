import { AreaChart } from "@tibeb-ui/charts";
import { formatDate, formatNumber } from "@tibeb-ui/utils";

// Stock moves in steps: it changes when a truck arrives or a container ships, not in between.
const weeks = [
  3_200, 3_200, 2_640, 2_640, 4_120, 3_720, 3_720, 3_080, 2_460, 4_580, 4_580, 3_860,
].map((bags, index) => ({
  week: new Date(Date.UTC(2026, 8, 7 + index * 7)).toISOString().slice(0, 10),
  bags,
}));

export default function AreaChartStep() {
  return (
    <AreaChart
      className="w-full"
      title="Green coffee in the Dire Dawa warehouse"
      description="60 kg bags at the end of each week. Stock refills after each harvest delivery."
      data={weeks}
      index="week"
      indexLabel="Week starting"
      indexFormatter={(value) =>
        formatDate(String(value), {
          locale: "en-US",
          month: "short",
          day: "numeric",
          timeZone: "UTC",
        })
      }
      config={{ bags: { label: "Bags in stock" } }}
      curve="step"
      valueFormatter={(value) => `${formatNumber(value, { locale: "en-US" })} bags`}
      locale="en-US"
    />
  );
}
