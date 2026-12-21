import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "@tibeb-ui/ui";
import { CircleAlert, Lock } from "lucide-react";
import { useState } from "react";

export default function InputGroupField() {
  const [phone, setPhone] = useState("91 234");
  const [applied, setApplied] = useState(false);
  const digits = phone.replace(/\D/g, "");
  const error =
    digits.length > 0 && digits.length !== 9
      ? "Enter the 9 digits after +251, like 911 234 567."
      : undefined;

  return (
    <div className="grid w-full max-w-sm gap-6">
      <Field error={error} required>
        <FieldLabel>Phone number</FieldLabel>
        <InputGroup>
          <InputGroupAddon>
            <InputGroupText>+251</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
          {error ? (
            <InputGroupAddon align="inline-end">
              <CircleAlert aria-hidden="true" className="text-destructive" />
            </InputGroupAddon>
          ) : null}
        </InputGroup>
        <FieldDescription>Ethiopian mobile number. We text a code to confirm it.</FieldDescription>
        <FieldError />
      </Field>
      <Field>
        <FieldLabel>Gift card</FieldLabel>
        <InputGroup>
          <InputGroupInput placeholder="GIFT-0000" onChange={() => setApplied(false)} />
          <InputGroupAddon align="inline-end">
            <InputGroupButton variant="secondary" onClick={() => setApplied(true)}>
              Apply
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        <FieldDescription aria-live="polite">
          {applied ? "ETB 500.00 taken off your order." : "Find the code on the back of the card."}
        </FieldDescription>
      </Field>
      <Field disabled>
        <FieldLabel>Branch code</FieldLabel>
        <InputGroup>
          <InputGroupAddon>
            <Lock aria-hidden="true" />
          </InputGroupAddon>
          <InputGroupInput defaultValue="HWS-04" />
        </InputGroup>
      </Field>
    </div>
  );
}
