import { AreaChart } from "@tibeb-ui/charts";
import { formatDate } from "@tibeb-ui/utils";

// Weekly active mobile banking customers over the last 12 weeks.
const weeks = [
  48_210, 49_030, 50_480, 51_120, 50_960, 52_870, 54_310, 55_020, 56_740, 58_115, 59_380, 61_204,
].map((customers, index) => ({
  week: new Date(Date.UTC(2026, 8, 21 + index * 7)).toISOString().slice(0, 10),
  customers,
}));

const shortDate = (value: unknown) =>
  formatDate(String(value), { locale: "en-US", month: "short", day: "numeric", timeZone: "UTC" });

export default function AreaChartCustomers() {
  return (
    <AreaChart
      className="w-full"
      title="Weekly active mobile banking customers"
      description="Up 27% in 12 weeks, after the telebirr integration launched."
      data={weeks}
      index="week"
      indexLabel="Week starting"
      indexFormatter={shortDate}
      config={{ customers: { label: "Active customers" } }}
      valueDomain={["auto", "auto"]}
      locale="en-US"
    />
  );
}
