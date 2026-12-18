import { Field, FieldDescription, FieldError, FieldLabel, Input, Textarea } from "@tibeb-ui/ui";
import { useState } from "react";

export default function FieldExample() {
  const [reference, setReference] = useState("PO-77");
  const error = /^PO-\d{4,}$/.test(reference)
    ? undefined
    : "Use the format PO- followed by at least 4 digits, e.g. PO-2291";

  return (
    <div className="grid w-full max-w-md gap-5">
      <Field error={error} required>
        <FieldLabel>Purchase order</FieldLabel>
        <Input value={reference} onChange={(event) => setReference(event.target.value)} />
        <FieldDescription>Printed on the customer's order form.</FieldDescription>
        <FieldError />
      </Field>
      <Field>
        <FieldLabel>Delivery notes</FieldLabel>
        <Textarea autoResize placeholder="Gate code, floor, contact on site…" />
        <FieldDescription>Drivers see this when they arrive.</FieldDescription>
      </Field>
    </div>
  );
}
