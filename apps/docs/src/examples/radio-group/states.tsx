import { Field, FieldError, FieldLabel, Label, RadioGroup, RadioGroupItem } from "@tibeb-ui/ui";
import { useState } from "react";

const pickups = [
  { value: "bole", label: "Bole, Edna Mall" },
  { value: "piassa", label: "Piassa, Churchill Avenue" },
  { value: "megenagna", label: "Megenagna, opens in March", disabled: true },
];

export default function RadioGroupStates() {
  const [pickup, setPickup] = useState("");

  return (
    <Field
      required
      error={pickup ? undefined : "Choose where you will collect the order."}
      className="w-full max-w-sm"
    >
      <FieldLabel>Pickup point</FieldLabel>
      <RadioGroup value={pickup} onValueChange={setPickup} name="pickup">
        {pickups.map((option) => (
          <div key={option.value} className="flex items-center gap-3">
            <RadioGroupItem
              id={`pickup-${option.value}`}
              value={option.value}
              disabled={option.disabled}
            />
            <Label htmlFor={`pickup-${option.value}`} className="font-normal">
              {option.label}
            </Label>
          </div>
        ))}
      </RadioGroup>
      <FieldError />
    </Field>
  );
}
