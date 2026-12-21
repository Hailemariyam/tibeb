import { DirectionScope, ToggleGroup, ToggleGroupItem } from "@tibeb-ui/ui";

const periods = [
  { value: "day", label: "Day", arabic: "يوم" },
  { value: "week", label: "Week", arabic: "أسبوع" },
  { value: "month", label: "Month", arabic: "شهر" },
];

export default function ToggleGroupAttached() {
  return (
    <div className="grid gap-6">
      <div className="grid gap-2">
        <p className="text-xs font-medium text-muted-foreground">Attached (spacing 0)</p>
        <ToggleGroup type="single" variant="outline" defaultValue="week" aria-label="Calendar view">
          {periods.map((period) => (
            <ToggleGroupItem key={period.value} value={period.value}>
              {period.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      <div className="grid gap-2">
        <p className="text-xs font-medium text-muted-foreground">Spaced (spacing 2)</p>
        <ToggleGroup
          type="single"
          variant="outline"
          spacing={2}
          defaultValue="week"
          aria-label="Report period"
        >
          {periods.map((period) => (
            <ToggleGroupItem key={period.value} value={period.value}>
              {period.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      <DirectionScope dir="rtl" lang="ar" className="grid gap-2">
        <p className="text-xs font-medium text-muted-foreground">من اليمين إلى اليسار</p>
        <ToggleGroup type="single" variant="outline" defaultValue="day" aria-label="عرض التقويم">
          {periods.map((period) => (
            <ToggleGroupItem key={period.value} value={period.value}>
              {period.arabic}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </DirectionScope>
    </div>
  );
}
