import { StatCard } from "@tibeb-ui/data-display";
import { formatCurrency, formatNumber } from "@tibeb-ui/utils";
import { Banknote, Clock, Smartphone, Users } from "lucide-react";

export default function StatCardKpis() {
  return (
    // Columns follow the width of the container, not the screen: two in the docs, four in a dashboard.
    <div className="@container w-full">
      <div className="grid gap-4 @lg:grid-cols-2 @5xl:grid-cols-4">
        <StatCard
          label="Loan disbursements"
          icon={<Banknote />}
          value={formatCurrency(4_215_000, "ETB", { locale: "en-US", notation: "compact" })}
          delta={{ value: 0.124, label: "vs last month" }}
          trend={[2.9, 3.1, 3.0, 3.4, 3.3, 3.6, 3.5, 3.8, 3.7, 3.9, 4.0, 4.2]}
          trendLabel="Monthly disbursements rose over the last 12 months."
          locale="en-US"
        />
        <StatCard
          label="Active customers"
          icon={<Users />}
          value={formatNumber(61_204, { locale: "en-US" })}
          delta={{ value: 0.031, label: "vs last week" }}
          trend={[52, 53, 54, 55, 55, 56, 57, 58, 58, 59, 60, 61]}
          locale="en-US"
        />
        <StatCard
          label="Late repayments"
          icon={<Clock />}
          value="38"
          delta={{ value: 0.086, label: "vs last month" }}
          goodDirection="down"
          trend={[29, 31, 30, 33, 32, 35, 34, 36, 35, 37, 36, 38]}
          locale="en-US"
        />
        <StatCard
          label="App rating"
          icon={<Smartphone />}
          value="4.6"
          delta={{ value: 0, label: "vs last month" }}
          footer="From 2,814 reviews on Android and iOS"
          locale="en-US"
        />
      </div>
    </div>
  );
}
