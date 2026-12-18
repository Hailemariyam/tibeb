import { Combobox, type ComboboxOption } from "@tibeb-ui/forms";
import { Field, FieldDescription, FieldLabel } from "@tibeb-ui/ui";
import { useState } from "react";

const branches: ComboboxOption[] = [
  {
    value: "AA-001",
    label: "Bole Medhanialem",
    description: "Branch 001 · Bole",
    group: "Addis Ababa",
    keywords: ["ቦሌ"],
  },
  {
    value: "AA-014",
    label: "Piassa",
    description: "Branch 014 · Arada",
    group: "Addis Ababa",
    keywords: ["ፒያሳ"],
  },
  {
    value: "AA-022",
    label: "Merkato",
    description: "Branch 022 · Addis Ketema",
    group: "Addis Ababa",
    keywords: ["መርካቶ"],
  },
  { value: "AA-031", label: "Kazanchis", description: "Branch 031 · Kirkos", group: "Addis Ababa" },
  { value: "AA-045", label: "Megenagna", description: "Branch 045 · Yeka", group: "Addis Ababa" },
  {
    value: "RG-102",
    label: "Hawassa Piassa",
    description: "Branch 102 · Sidama",
    group: "Regional",
    keywords: ["ሀዋሳ", "Awasa"],
  },
  {
    value: "RG-118",
    label: "Bahir Dar",
    description: "Branch 118 · Amhara",
    group: "Regional",
    keywords: ["ባሕር ዳር"],
  },
  {
    value: "RG-121",
    label: "Gondar",
    description: "Branch 121 · Amhara",
    group: "Regional",
    keywords: ["ጎንደር"],
  },
  {
    value: "RG-134",
    label: "Adama",
    description: "Branch 134 · Oromia",
    group: "Regional",
    keywords: ["Nazret", "አዳማ"],
  },
  {
    value: "RG-140",
    label: "Dire Dawa Kezira",
    description: "Branch 140 · Dire Dawa",
    group: "Regional",
    keywords: ["ድሬ ዳዋ"],
  },
  {
    value: "RG-157",
    label: "Jimma",
    description: "Temporarily closed for renovation",
    group: "Regional",
    disabled: true,
  },
  {
    value: "RG-163",
    label: "Mekelle",
    description: "Branch 163 · Tigray",
    group: "Regional",
    keywords: ["መቐለ"],
  },
];

export default function ComboboxBranch() {
  const [branch, setBranch] = useState<string | null>("AA-014");

  return (
    <Field className="w-full max-w-xs">
      <FieldLabel>Home branch</FieldLabel>
      <Combobox
        options={branches}
        value={branch}
        onValueChange={setBranch}
        placeholder="Choose a branch"
        searchPlaceholder="Search by name, code or city…"
        searchLabel="Search branches"
        emptyText="No branch matches. Try the city name."
      />
      <FieldDescription>Search in English or Amharic, or by branch code.</FieldDescription>
    </Field>
  );
}
