import { PieChart, type ChartConfig } from "@tibeb-ui/charts";
import { formatNumber } from "@tibeb-ui/utils";

// Savings accounts open at one Hawassa branch, by product.
const accounts = [
  { product: "regular", count: 4_820 },
  { product: "women", count: 2_310 },
  { product: "interestFree", count: 1_640 },
  { product: "youth", count: 1_105 },
  { product: "fixed", count: 615 },
];

const config = {
  regular: { label: "Regular savings" },
  women: { label: "Women's savings" },
  interestFree: { label: "Interest-free" },
  youth: { label: "Youth savings" },
  fixed: { label: "Fixed deposit" },
} satisfies ChartConfig;

export default function PieChartSavings() {
  return (
    <PieChart
      className="w-full max-w-md"
      title="Savings accounts by product"
      description="Accounts open at the Hawassa Piassa branch at the end of the quarter."
      data={accounts}
      category="product"
      value="count"
      categoryLabel="Product"
      valueLabel="Accounts"
      config={config}
      valueFormatter={(value) => formatNumber(value, { locale: "en-US" })}
      locale="en-US"
    />
  );
}
