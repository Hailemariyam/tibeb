import { Field, FieldDescription, FieldError, FieldLabel, Input } from "@tibeb-ui/ui";
import { useState } from "react";

export default function InputStates() {
  const [tin, setTin] = useState("00123");
  const error = /^\d{10}$/.test(tin) ? undefined : "Enter all 10 digits of the TIN.";

  return (
    <div className="grid w-full max-w-sm gap-6">
      <Field error={error}>
        <FieldLabel>Tax identification number</FieldLabel>
        <Input inputMode="numeric" value={tin} onChange={(event) => setTin(event.target.value)} />
        <FieldError />
      </Field>
      <Field disabled>
        <FieldLabel>Account number</FieldLabel>
        <Input defaultValue="1000 2345 6789" />
        <FieldDescription>Contact your branch to change it.</FieldDescription>
      </Field>
      <Field>
        <FieldLabel>Merchant ID</FieldLabel>
        <Input defaultValue="MRC-55210" readOnly />
      </Field>
      <div className="grid gap-2">
        <Input size="sm" aria-label="Small" placeholder="Small" />
        <Input aria-label="Medium" placeholder="Medium (default)" />
        <Input size="lg" aria-label="Large" placeholder="Large" />
      </div>
    </div>
  );
}
