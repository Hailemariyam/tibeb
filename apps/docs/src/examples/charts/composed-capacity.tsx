import { ComposedChart, type ChartConfig } from "@tibeb-ui/charts";

const days = [
  { day: "Mon", capacity: 180, delivered: 152 },
  { day: "Tue", capacity: 180, delivered: 171 },
  { day: "Wed", capacity: 180, delivered: 164 },
  { day: "Thu", capacity: 220, delivered: 208 },
  { day: "Fri", capacity: 220, delivered: 219 },
  { day: "Sat", capacity: 140, delivered: 131 },
  { day: "Sun", capacity: 90, delivered: 58 },
];

// The area is how much the vans can carry; bars show what they did carry.
const config = {
  capacity: { label: "Van capacity", type: "area", color: "var(--tb-muted-foreground)" },
  delivered: { label: "Delivered", type: "bar", color: 1 },
} satisfies ChartConfig;

export default function ComposedChartCapacity() {
  return (
    <ComposedChart
      className="w-full"
      title="Deliveries from the Adama depot"
      description="Parcels per day this week. Friday ran at full capacity."
      data={days}
      index="day"
      indexLabel="Day"
      config={config}
      curve="step"
      locale="en-US"
    />
  );
}
