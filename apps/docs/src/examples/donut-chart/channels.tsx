import { DonutChart, type ChartConfig } from "@tibeb-ui/charts";
import { formatCurrency } from "@tibeb-ui/utils";

const payments = [
  { channel: "telebirr", amount: 6_210_000 },
  { channel: "cbe", amount: 3_388_000 },
  { channel: "card", amount: 1_694_000 },
  { channel: "transfer", amount: 1_102_000 },
  { channel: "cash", amount: 486_000 },
];

// Largest first: the parts are drawn clockwise from twelve o'clock in this order.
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
    <DonutChart
      className="w-full max-w-md"
      title="Collections by channel, Q4"
      description="Everything collected from October to December, by how customers paid."
      data={payments}
      category="channel"
      value="amount"
      categoryLabel="Channel"
      valueLabel="Amount"
      config={config}
      valueFormatter={birr}
      footer="Mobile money (telebirr and CBE Birr) brought in three of every four birr; cash fell below 4%."
      locale="en-US"
    />
  );
}
