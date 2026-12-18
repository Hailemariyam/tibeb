import { MultiSelect, type ComboboxOption } from "@tibeb-ui/forms";
import { Field, FieldDescription, FieldLabel } from "@tibeb-ui/ui";
import { useState } from "react";

const regions: ComboboxOption[] = [
  { value: "addis-ababa", label: "Addis Ababa", description: "Same-day delivery" },
  { value: "afar", label: "Afar" },
  { value: "amhara", label: "Amhara" },
  { value: "benishangul-gumuz", label: "Benishangul-Gumuz" },
  { value: "dire-dawa", label: "Dire Dawa", description: "Next-day delivery" },
  { value: "gambela", label: "Gambela" },
  { value: "harari", label: "Harari" },
  { value: "oromia", label: "Oromia" },
  { value: "sidama", label: "Sidama" },
  { value: "somali", label: "Somali" },
  { value: "south-west", label: "South West Ethiopia" },
  { value: "tigray", label: "Tigray", description: "Paused while routes reopen", disabled: true },
];

export default function MultiSelectRegions() {
  const [selected, setSelected] = useState(["addis-ababa", "oromia"]);

  return (
    <Field className="w-full max-w-sm">
      <FieldLabel>Delivery regions</FieldLabel>
      <MultiSelect
        options={regions}
        value={selected}
        onValueChange={setSelected}
        maxSelected={5}
        placeholder="Choose regions"
        searchPlaceholder="Search regions…"
        searchLabel="Search regions"
      />
      <FieldDescription>Your plan covers up to 5 regions.</FieldDescription>
    </Field>
  );
}
