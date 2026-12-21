import { AreaChart } from "@tibeb-ui/charts";
import { formatDate } from "@tibeb-ui/utils";
import { TrendingUp } from "lucide-react";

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
      description="Customers who signed in to the app at least once that week."
      data={weeks}
      index="week"
      indexLabel="Week starting"
      indexFormatter={shortDate}
      config={{ customers: { label: "Active customers" } }}
      valueDomain={["auto", "auto"]}
      footer={
        <>
          <p className="flex items-center gap-1.5 font-medium text-foreground">
            Up 27% in 12 weeks <TrendingUp aria-hidden="true" className="size-4" />
          </p>
          <p>21 September to 7 December 2026, since the telebirr integration launched.</p>
        </>
      }
      locale="en-US"
    />
  );
}
