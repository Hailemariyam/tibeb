import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@tibeb-ui/ui";
import { useState } from "react";

const currencies = ["ETB", "USD", "EUR", "KES"];
const sizes = ["sm", "md", "lg"] as const;

export default function SelectStates() {
  const [payout, setPayout] = useState("");

  return (
    <div className="grid w-full max-w-sm gap-6">
      <Field required error={payout ? undefined : "Choose the currency for your payouts."}>
        <FieldLabel>Payout currency</FieldLabel>
        <Select value={payout} onValueChange={setPayout}>
          <SelectTrigger>
            <SelectValue placeholder="Select a currency" />
          </SelectTrigger>
          <SelectContent>
            {currencies.map((code) => (
              <SelectItem key={code} value={code}>
                {code}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <FieldError />
      </Field>
      <Field disabled>
        <FieldLabel>Reporting currency</FieldLabel>
        <Select defaultValue="ETB">
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ETB">ETB</SelectItem>
          </SelectContent>
        </Select>
        <FieldDescription>Set by your accountant. Ask them to change it.</FieldDescription>
      </Field>
      <div className="grid gap-2 sm:grid-cols-3">
        {sizes.map((size) => (
          <Select key={size} defaultValue={size}>
            <SelectTrigger size={size} aria-label={`Size ${size}`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sizes.map((option) => (
                <SelectItem key={option} value={option}>
                  Size {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ))}
      </div>
    </div>
  );
}
