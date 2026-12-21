import {
  Field,
  FieldDescription,
  FieldLabel,
  NativeSelect,
  NativeSelectOption,
} from "@tibeb-ui/ui";
import { Truck } from "lucide-react";
import { useState } from "react";

const regions = [
  "Addis Ababa",
  "Afar",
  "Amhara",
  "Benishangul-Gumuz",
  "Central Ethiopia",
  "Dire Dawa",
  "Gambela",
  "Harari",
  "Oromia",
  "Sidama",
  "Somali",
  "South Ethiopia",
  "South West Ethiopia",
  "Tigray",
];

function deliveryTime(region: string) {
  if (region === "Addis Ababa") return "Tomorrow, before 6 PM";
  if (region === "Dire Dawa" || region === "Oromia" || region === "Sidama") return "In 2–3 days";
  return "In 3–5 days";
}

export default function NativeSelectRegion() {
  const [region, setRegion] = useState("");

  return (
    <div className="grid w-full max-w-sm gap-4">
      <Field required>
        <FieldLabel>Delivery region</FieldLabel>
        <NativeSelect
          name="region"
          autoComplete="address-level1"
          value={region}
          onChange={(event) => setRegion(event.target.value)}
        >
          <NativeSelectOption value="" disabled>
            Choose a region
          </NativeSelectOption>
          {regions.map((name) => (
            <NativeSelectOption key={name}>{name}</NativeSelectOption>
          ))}
        </NativeSelect>
        <FieldDescription>On a phone, this opens your device's own picker.</FieldDescription>
      </Field>
      <p
        aria-live="polite"
        className="flex items-center gap-2 rounded-lg border bg-muted/50 px-3 py-2.5 text-sm"
      >
        <Truck aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
        {region ? (
          <span>
            Delivery to {region}: <span className="font-medium">{deliveryTime(region)}</span>
          </span>
        ) : (
          <span className="text-muted-foreground">Choose a region to see delivery times.</span>
        )}
      </p>
    </div>
  );
}
