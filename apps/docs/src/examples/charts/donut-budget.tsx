import { DonutChart, type ChartConfig } from "@tibeb-ui/charts";
import { formatCurrency } from "@tibeb-ui/utils";

const lines = [
  { line: "salaries", amount: 8_640_000 },
  { line: "medicines", amount: 4_150_000 },
  { line: "equipment", amount: 2_380_000 },
  { line: "rent", amount: 1_420_000 },
  { line: "training", amount: 610_000 },
];

const config = {
  salaries: { label: "Salaries" },
  medicines: { label: "Medicines" },
  equipment: { label: "Equipment" },
  rent: { label: "Rent and utilities" },
  training: { label: "Training" },
} satisfies ChartConfig;

export default function DonutChartBudget() {
  return (
    <DonutChart
      className="w-full"
      title="Hawassa clinic budget, 2026"
      description="Half the budget pays the people who run the clinic."
      data={lines}
      category="line"
      value="amount"
      categoryLabel="Budget line"
      valueLabel="Amount"
      totalLabel="Budget"
      config={config}
      valueFormatter={(value) =>
        formatCurrency(value, "ETB", {
          locale: "en-US",
          notation: "compact",
          maximumFractionDigits: 1,
        })
      }
      locale="en-US"
    />
  );
}
