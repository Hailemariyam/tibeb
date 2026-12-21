import { DonutChart, type ChartConfig } from "@tibeb-ui/charts";
import { SegmentedControl } from "@tibeb-ui/ui";
import { formatCurrency } from "@tibeb-ui/utils";
import { useState } from "react";

const quarters = {
  q3: [
    { channel: "mobile", amount: 5_430_000 },
    { channel: "transfer", amount: 3_240_000 },
    { channel: "card", amount: 1_502_000 },
    { channel: "cash", amount: 912_000 },
  ],
  q4: [
    { channel: "mobile", amount: 6_210_000 },
    { channel: "transfer", amount: 3_388_000 },
    { channel: "card", amount: 1_694_000 },
    { channel: "cash", amount: 486_000 },
  ],
};

type Quarter = keyof typeof quarters;

const config = {
  mobile: { label: "Mobile money" },
  transfer: { label: "Bank transfer" },
  card: { label: "Card" },
  cash: { label: "Cash" },
} satisfies ChartConfig;

export default function DonutChartInteractive() {
  const [quarter, setQuarter] = useState<Quarter>("q4");
  return (
    <DonutChart
      className="w-full"
      title="Collections by channel"
      description="Cash fell to 4% of collections in Q4."
      data={quarters[quarter]}
      category="channel"
      value="amount"
      categoryLabel="Channel"
      valueLabel="Amount"
      config={config}
      valueFormatter={(value) =>
        formatCurrency(value, "ETB", {
          locale: "en-US",
          notation: "compact",
          maximumFractionDigits: 1,
        })
      }
      actions={
        <SegmentedControl
          size="sm"
          aria-label="Quarter"
          options={[
            { value: "q3", label: "Q3" },
            { value: "q4", label: "Q4" },
          ]}
          value={quarter}
          onValueChange={setQuarter}
        />
      }
      locale="en-US"
    />
  );
}
