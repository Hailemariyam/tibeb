import { CascadingSelect, type CascadeOption } from "@tibeb-ui/forms";
import { Field, FieldDescription, FieldLabel } from "@tibeb-ui/ui";
import { useState } from "react";

const categories: CascadeOption[] = [
  { value: "coffee", label: "Coffee", hasChildren: true },
  { value: "textiles", label: "Textiles", hasChildren: true },
  { value: "spices", label: "Spices", hasChildren: true },
];

// Stands in for a request to the catalog service.
const catalog: Record<string, CascadeOption[]> = {
  coffee: [
    { value: "yirgacheffe", label: "Yirgacheffe", description: "Washed, floral" },
    { value: "sidamo", label: "Sidamo", description: "Natural, berry" },
    { value: "harar", label: "Harar", description: "Natural, wine-like" },
    { value: "jimma", label: "Jimma", description: "Natural, earthy" },
  ],
  textiles: [
    { value: "netela", label: "Netela", description: "Light shawl" },
    { value: "gabi", label: "Gabi", description: "Thick four-layer wrap" },
    { value: "habesha-kemis", label: "Habesha kemis", description: "Embroidered dress" },
  ],
  spices: [
    { value: "berbere", label: "Berbere" },
    { value: "mitmita", label: "Mitmita" },
    { value: "korerima", label: "Korerima" },
  ],
};

function loadSubcategories(option: CascadeOption): Promise<CascadeOption[]> {
  return new Promise((resolve) => {
    window.setTimeout(() => resolve(catalog[option.value] ?? []), 600);
  });
}

export default function CascadingSelectCategories() {
  const [path, setPath] = useState<string[] | null>(null);

  return (
    <Field className="w-full max-w-sm">
      <FieldLabel>Export category</FieldLabel>
      <CascadingSelect
        options={categories}
        value={path}
        onValueChange={(next) => setPath(next)}
        loadChildren={loadSubcategories}
        changeOnSelect
        placeholder="Choose a category"
        searchLabel="Search categories"
      />
      <FieldDescription>
        Choose a whole category or one product. Products load when a category opens.
      </FieldDescription>
    </Field>
  );
}
