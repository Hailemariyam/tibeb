import { Checkbox, Field, FieldDescription, FieldLabel } from "@tibeb-ui/ui";
import { useState } from "react";

const reports = [
  {
    id: "sales",
    label: "Daily sales summary",
    detail: "Every morning at 7:00, for the day before.",
  },
  {
    id: "inventory",
    label: "Low inventory alerts",
    detail: "When a product drops below 10 units.",
  },
  { id: "payouts", label: "Payout confirmations", detail: "After each transfer to your bank." },
];

export default function CheckboxExample() {
  const [selected, setSelected] = useState<string[]>(["sales", "payouts"]);
  const all = selected.length === reports.length;
  const some = selected.length > 0 && !all;

  return (
    <fieldset className="w-full max-w-sm min-w-0">
      <legend className="font-medium">Email reports</legend>
      <p className="mt-1 text-sm text-muted-foreground">Sent to finance@bolespice.example</p>
      <div className="mt-4 grid gap-4 rounded-lg border bg-surface p-4 shadow-xs">
        <Field orientation="horizontal">
          <Checkbox
            checked={all ? true : some ? "indeterminate" : false}
            onCheckedChange={(checked) =>
              setSelected(checked === true ? reports.map((report) => report.id) : [])
            }
          />
          <FieldLabel>All reports</FieldLabel>
        </Field>
        <div className="grid gap-4 border-t pt-4 ps-7">
          {reports.map((report) => (
            <Field key={report.id} orientation="horizontal">
              <Checkbox
                checked={selected.includes(report.id)}
                onCheckedChange={(checked) =>
                  setSelected((current) =>
                    checked === true
                      ? [...current, report.id]
                      : current.filter((id) => id !== report.id),
                  )
                }
              />
              <FieldLabel className="font-normal">{report.label}</FieldLabel>
              <FieldDescription>{report.detail}</FieldDescription>
            </Field>
          ))}
        </div>
      </div>
    </fieldset>
  );
}
