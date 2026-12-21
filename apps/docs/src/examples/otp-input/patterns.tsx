import { OTPInput, REGEXP_ONLY_DIGITS_AND_CHARS } from "@tibeb-ui/forms";
import { Field, FieldDescription, FieldLabel } from "@tibeb-ui/ui";
import { useState } from "react";

export default function OTPInputPatterns() {
  const [reference, setReference] = useState("");

  return (
    <div className="grid w-full max-w-sm gap-8">
      <Field>
        <FieldLabel>Parcel locker code</FieldLabel>
        <OTPInput length={4} />
        <FieldDescription>The four digits from your pickup SMS.</FieldDescription>
      </Field>
      <Field>
        <FieldLabel>Booking reference</FieldLabel>
        <OTPInput
          length={6}
          groups={[3, 3]}
          pattern={REGEXP_ONLY_DIGITS_AND_CHARS}
          value={reference}
          // Letters are stored in capitals, as they are printed on the ticket.
          onValueChange={(next) => setReference(next.toUpperCase())}
          autoComplete="off"
        />
        <FieldDescription>Letters and digits, from your bus ticket to Bahir Dar.</FieldDescription>
      </Field>
      <Field disabled>
        <FieldLabel>Sign-in code</FieldLabel>
        <OTPInput defaultValue="482193" length={6} groups={[2, 2, 2]} />
        <FieldDescription>Wait 30 seconds to request another code.</FieldDescription>
      </Field>
    </div>
  );
}
