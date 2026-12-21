import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  NativeSelect,
  NativeSelectOption,
} from "@tibeb-ui/ui";
import { useState } from "react";

export default function NativeSelectStates() {
  const [payment, setPayment] = useState("");

  return (
    <div className="grid w-full max-w-sm gap-6">
      <Field error={payment ? undefined : "Choose how the customer will pay."} required>
        <FieldLabel>Payment method</FieldLabel>
        <NativeSelect value={payment} onChange={(event) => setPayment(event.target.value)}>
          <NativeSelectOption value="" disabled>
            Choose a method
          </NativeSelectOption>
          <NativeSelectOption value="cash">Cash on delivery</NativeSelectOption>
          <NativeSelectOption value="mobile">Mobile money</NativeSelectOption>
          <NativeSelectOption value="bank">Bank transfer</NativeSelectOption>
        </NativeSelect>
        <FieldError />
      </Field>
      <Field disabled>
        <FieldLabel>Currency</FieldLabel>
        <NativeSelect defaultValue="ETB">
          <NativeSelectOption value="ETB">Ethiopian birr (ETB)</NativeSelectOption>
          <NativeSelectOption value="USD">US dollar (USD)</NativeSelectOption>
        </NativeSelect>
        <FieldDescription>Set by your Addis Ababa branch.</FieldDescription>
      </Field>
    </div>
  );
}
