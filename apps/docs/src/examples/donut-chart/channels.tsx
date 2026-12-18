import { DonutChart, PieChart, type ChartConfig } from "@tibeb-ui/charts";
import { formatCurrency } from "@tibeb-ui/utils";

const payments = [
  { channel: "telebirr", amount: 6_210_000 },
  { channel: "cbe", amount: 3_388_000 },
  { channel: "card", amount: 1_694_000 },
  { channel: "transfer", amount: 1_102_000 },
  { channel: "cash", amount: 486_000 },
];

const config = {
  telebirr: { label: "telebirr" },
  cbe: { label: "CBE Birr" },
  card: { label: "Card" },
  transfer: { label: "Bank transfer" },
  cash: { label: "Cash" },
} satisfies ChartConfig;

const birr = (value: number) =>
  formatCurrency(value, "ETB", { locale: "en-US", notation: "compact", maximumFractionDigits: 1 });

export default function DonutChartChannels() {
  return (
    <div className="grid w-full gap-4 lg:grid-cols-2">
      <DonutChart
        title="Collections by channel, Q4"
        data={payments}
        category="channel"
        value="amount"
        categoryLabel="Channel"
        valueLabel="Amount"
        config={config}
        valueFormatter={birr}
        locale="en-US"
      />
      <PieChart
        title="Collections by channel, Q4 (pie)"
        data={payments}
        category="channel"
        value="amount"
        categoryLabel="Channel"
        valueLabel="Amount"
        config={config}
        valueFormatter={birr}
        locale="en-US"
      />
    </div>
  );
}
