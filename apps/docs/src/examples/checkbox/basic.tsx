import { Checkbox, Label } from "@tibeb-ui/ui";
import { useState } from "react";

const reports = [
  { id: "sales", label: "Daily sales summary" },
  { id: "inventory", label: "Low inventory alerts" },
  { id: "payouts", label: "Payout confirmations" },
];

export default function CheckboxExample() {
  const [selected, setSelected] = useState<string[]>(["sales"]);
  const all = selected.length === reports.length;
  const some = selected.length > 0 && !all;

  return (
    <fieldset className="grid w-full max-w-sm gap-3">
      <legend className="mb-2 text-sm font-medium">Email reports</legend>
      <div className="flex items-center gap-2.5">
        <Checkbox
          id="reports-all"
          checked={all ? true : some ? "indeterminate" : false}
          onCheckedChange={(checked) =>
            setSelected(checked === true ? reports.map((report) => report.id) : [])
          }
        />
        <Label htmlFor="reports-all">All reports</Label>
      </div>
      <div className="grid gap-3 ps-6">
        {reports.map((report) => (
          <div key={report.id} className="flex items-center gap-2.5">
            <Checkbox
              id={`report-${report.id}`}
              checked={selected.includes(report.id)}
              onCheckedChange={(checked) =>
                setSelected((current) =>
                  checked === true
                    ? [...current, report.id]
                    : current.filter((id) => id !== report.id),
                )
              }
            />
            <Label htmlFor={`report-${report.id}`} className="font-normal">
              {report.label}
            </Label>
          </div>
        ))}
      </div>
    </fieldset>
  );
}
