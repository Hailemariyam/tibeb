import { Checkbox, Field, FieldDescription, FieldError, FieldLabel } from "@tibeb-ui/ui";
import { useState } from "react";

export default function CheckboxStates() {
  const [accepted, setAccepted] = useState(false);

  return (
    <div className="grid w-full max-w-sm gap-6">
      <Field
        orientation="horizontal"
        required
        error={accepted ? undefined : "Accept the agreement to activate payouts."}
      >
        <Checkbox checked={accepted} onCheckedChange={(checked) => setAccepted(checked === true)} />
        <FieldLabel>I accept the merchant agreement</FieldLabel>
        <FieldError />
      </Field>
      <Field orientation="horizontal" disabled>
        <Checkbox defaultChecked />
        <FieldLabel>Two-step verification</FieldLabel>
        <FieldDescription>Required by your administrator.</FieldDescription>
      </Field>
      <Field orientation="horizontal">
        <Checkbox size="md" defaultChecked />
        <FieldLabel className="text-base">Larger box, for touch screens</FieldLabel>
      </Field>
    </div>
  );
}
