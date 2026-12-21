import { LineChart, SeriesKey, chartColor, type ChartConfig } from "@tibeb-ui/charts";
import { ToggleGroup, ToggleGroupItem } from "@tibeb-ui/ui";
import { useState } from "react";

// Average days from order to doorstep, by delivery hub.
const months = [
  { month: "Jan", addis: 1.9, hawassa: 3.4, bahirDar: 4.1, direDawa: 4.6 },
  { month: "Feb", addis: 1.8, hawassa: 3.3, bahirDar: 4.0, direDawa: 4.4 },
  { month: "Mar", addis: 1.8, hawassa: 3.0, bahirDar: 3.8, direDawa: 4.3 },
  { month: "Apr", addis: 1.6, hawassa: 2.8, bahirDar: 3.9, direDawa: 4.0 },
  { month: "May", addis: 1.5, hawassa: 2.7, bahirDar: 3.5, direDawa: 3.8 },
  { month: "Jun", addis: 1.4, hawassa: 2.5, bahirDar: 3.2, direDawa: 3.7 },
  { month: "Jul", addis: 1.4, hawassa: 2.4, bahirDar: 3.0, direDawa: 3.3 },
  { month: "Aug", addis: 1.2, hawassa: 2.2, bahirDar: 2.9, direDawa: 3.1 },
];

// Fixed colors per city: switching one off leaves the others as they were.
const cities = {
  addis: { label: "Addis Ababa", color: 1 },
  hawassa: { label: "Hawassa", color: 2 },
  bahirDar: { label: "Bahir Dar", color: 3 },
  direDawa: { label: "Dire Dawa", color: 4 },
} satisfies ChartConfig;

type City = keyof typeof cities;

export default function LineChartInteractive() {
  const [shown, setShown] = useState<string[]>(Object.keys(cities));
  const config = Object.fromEntries(
    Object.entries(cities).filter(([key]) => shown.includes(key)),
  ) satisfies ChartConfig;
  return (
    <LineChart
      className="w-full"
      title="Delivery time by hub"
      description="Average days from order to doorstep. Every hub is faster than in January."
      data={months}
      index="month"
      indexLabel="Month"
      config={config}
      legend={false}
      dots
      valueFormatter={(value) => `${value.toFixed(1)} days`}
      actions={
        <ToggleGroup
          type="multiple"
          variant="outline"
          size="sm"
          spacing={1}
          aria-label="Hubs"
          value={shown}
          onValueChange={(next: string[]) => next.length > 0 && setShown(next)}
          className="flex-wrap"
        >
          {(Object.keys(cities) as City[]).map((key) => (
            <ToggleGroupItem key={key} value={key} className="gap-1.5 text-xs">
              <SeriesKey color={chartColor(cities[key].color)} shape="line" />
              {cities[key].label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      }
      locale="en-US"
    />
  );
}
