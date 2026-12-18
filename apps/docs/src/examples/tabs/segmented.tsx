import { Tabs, TabsContent, TabsList, TabsTrigger } from "@tibeb-ui/navigation";
import { formatCurrency } from "@tibeb-ui/utils";

const totals = { day: 48_200, week: 312_900, month: 1_284_500 };

export default function TabsSegmented() {
  return (
    <Tabs variant="segmented" defaultValue="week" className="w-full max-w-sm items-center">
      <TabsList aria-label="Reporting period">
        <TabsTrigger value="day">Today</TabsTrigger>
        <TabsTrigger value="week">This week</TabsTrigger>
        <TabsTrigger value="month">This month</TabsTrigger>
      </TabsList>
      {(Object.keys(totals) as (keyof typeof totals)[]).map((period) => (
        <TabsContent key={period} value={period} className="text-center">
          <p className="text-sm text-muted-foreground">Revenue</p>
          <p className="text-3xl font-semibold tabular-nums">
            {formatCurrency(totals[period], "ETB", { maximumFractionDigits: 0 })}
          </p>
        </TabsContent>
      ))}
    </Tabs>
  );
}
