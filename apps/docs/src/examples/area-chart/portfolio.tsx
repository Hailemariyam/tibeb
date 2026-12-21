import { AreaChart, type ChartConfig } from "@tibeb-ui/charts";
import { formatCurrency } from "@tibeb-ui/utils";

const months = [
  { month: "Jul", sme: 182, agriculture: 96, housing: 64, personal: 41 },
  { month: "Aug", sme: 188, agriculture: 104, housing: 66, personal: 43 },
  { month: "Sep", sme: 195, agriculture: 117, housing: 69, personal: 44 },
  { month: "Oct", sme: 203, agriculture: 128, housing: 71, personal: 47 },
  { month: "Nov", sme: 214, agriculture: 131, housing: 74, personal: 49 },
  { month: "Dec", sme: 226, agriculture: 125, housing: 78, personal: 52 },
];

const config = {
  sme: { label: "Small business" },
  agriculture: { label: "Agriculture" },
  housing: { label: "Housing" },
  personal: { label: "Personal" },
} satisfies ChartConfig;

export default function AreaChartPortfolio() {
  return (
    <AreaChart
      className="w-full"
      title="Loan portfolio by product"
      description="Outstanding balance in millions of birr. The top edge is the whole portfolio, and the tooltip adds it up."
      data={months}
      index="month"
      indexLabel="Month"
      config={config}
      stacked
      valueFormatter={(value) =>
        `${formatCurrency(value, "ETB", { locale: "en-US", maximumFractionDigits: 0 })}M`
      }
      footer="ETB 481M outstanding in December, up 26% since July. Agriculture eased after the harvest."
      locale="en-US"
    />
  );
}
