import {
  Field,
  FieldDescription,
  FieldLabel,
  Label,
  RadioGroup,
  RadioGroupItem,
} from "@tibeb-ui/ui";

const periods = [
  { value: "monthly", label: "Monthly" },
  { value: "quarterly", label: "Quarterly" },
  { value: "yearly", label: "Yearly, save 15%" },
];

export default function RadioGroupHorizontal() {
  return (
    <Field className="w-full max-w-md">
      {/* Inside a Field the group is named by the FieldLabel, through aria-labelledby. */}
      <FieldLabel>Billing period</FieldLabel>
      <RadioGroup orientation="horizontal" defaultValue="yearly" name="period">
        {periods.map((period) => (
          <div key={period.value} className="flex items-center gap-2">
            <RadioGroupItem id={`period-${period.value}`} value={period.value} />
            <Label htmlFor={`period-${period.value}`} className="font-normal">
              {period.label}
            </Label>
          </div>
        ))}
      </RadioGroup>
      <FieldDescription>You can change it at the end of any billing period.</FieldDescription>
    </Field>
  );
}
