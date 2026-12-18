import { Label, RadioGroup, RadioGroupItem } from "@tibeb-ui/ui";

export default function RadioGroupHorizontal() {
  return (
    <RadioGroup aria-label="Billing period" orientation="horizontal" defaultValue="monthly">
      {["Monthly", "Quarterly", "Yearly"].map((period) => (
        <div key={period} className="flex items-center gap-2">
          <RadioGroupItem id={`period-${period}`} value={period.toLowerCase()} />
          <Label htmlFor={`period-${period}`}>{period}</Label>
        </div>
      ))}
    </RadioGroup>
  );
}
