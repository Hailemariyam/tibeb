import { LineChart } from "@tibeb-ui/charts";
import { formatCurrency } from "@tibeb-ui/utils";

// A price holds until it changes, so the line moves in steps and marks every month.
const months = [
  { month: "Jan", price: 1_450 },
  { month: "Feb", price: 1_450 },
  { month: "Mar", price: 1_520 },
  { month: "Apr", price: 1_520 },
  { month: "May", price: 1_520 },
  { month: "Jun", price: 1_640 },
  { month: "Jul", price: 1_640 },
  { month: "Aug", price: 1_760 },
  { month: "Sep", price: 1_760 },
  { month: "Oct", price: 1_880 },
];

export default function LineChartStep() {
  return (
    <LineChart
      className="w-full"
      title="Price of roasted coffee in Addis Ababa"
      description="Shop price per kilogram. Four rises this year, 30% in all."
      data={months}
      index="month"
      indexLabel="Month"
      config={{ price: { label: "Price per kg" } }}
      curve="step"
      dots
      valueDomain={[1_200, 2_000]}
      valueFormatter={(value) =>
        formatCurrency(value, "ETB", { locale: "en-US", maximumFractionDigits: 0 })
      }
      locale="en-US"
    />
  );
}
