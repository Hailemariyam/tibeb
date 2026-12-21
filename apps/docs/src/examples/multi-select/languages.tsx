import { MultiSelect, type ComboboxOption } from "@tibeb-ui/forms";
import { Field, FieldDescription, FieldLabel } from "@tibeb-ui/ui";

const ethiopian = "Ethiopian languages";
const other = "Other languages";

// Keywords hold each name in its own script, so "አማርኛ" finds Amharic.
const languages: ComboboxOption[] = [
  { value: "am", label: "Amharic", keywords: ["አማርኛ"], group: ethiopian },
  { value: "om", label: "Afaan Oromoo", keywords: ["Oromo"], group: ethiopian },
  { value: "ti", label: "Tigrinya", keywords: ["ትግርኛ"], group: ethiopian },
  { value: "so", label: "Somali", keywords: ["Soomaali"], group: ethiopian },
  { value: "sid", label: "Sidaamu Afoo", keywords: ["Sidama"], group: ethiopian },
  { value: "wal", label: "Wolaytta", group: ethiopian },
  { value: "aa", label: "Afar", keywords: ["Qafar af"], group: ethiopian },
  { value: "gez", label: "Geʽez", description: "Liturgical", keywords: ["ግዕዝ"], group: ethiopian },
  { value: "en", label: "English", group: other },
  { value: "ar", label: "Arabic", keywords: ["العربية"], group: other },
  { value: "fr", label: "French", keywords: ["Français"], group: other },
  { value: "zh", label: "Mandarin", keywords: ["Chinese", "中文"], group: other },
];

export default function MultiSelectLanguages() {
  return (
    <Field className="w-full max-w-sm">
      <FieldLabel>Languages the agent speaks</FieldLabel>
      <MultiSelect
        options={languages}
        defaultValue={["am", "om", "ti", "en", "ar"]}
        maxChips={3}
        name="languages"
        placeholder="Choose languages"
        searchPlaceholder="Search in any script…"
        searchLabel="Search languages"
      />
      <FieldDescription>
        Customers are routed to an agent who speaks their language.
      </FieldDescription>
    </Field>
  );
}
