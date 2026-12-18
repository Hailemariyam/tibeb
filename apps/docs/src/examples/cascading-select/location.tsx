import { CascadingSelect } from "@tibeb-ui/forms";
import { Field, FieldDescription, FieldLabel } from "@tibeb-ui/ui";
import { useState } from "react";
import { regions } from "./regions.js";

export default function CascadingSelectLocation() {
  const [path, setPath] = useState<string[] | null>(["amhara", "bahir-dar", "tana"]);

  return (
    <Field className="w-full max-w-sm">
      <FieldLabel>Business location</FieldLabel>
      <CascadingSelect
        options={regions}
        value={path}
        onValueChange={(next) => setPath(next)}
        name="woreda"
        placeholder="Region / zone / woreda"
        searchPlaceholder="Search any region, zone or woreda…"
        searchLabel="Search locations"
      />
      <FieldDescription>
        Type a woreda such as “Bole” or “ባሕር ዳር” to skip the levels.
        {path ? ` Stored as ${path.join(" › ")}.` : null}
      </FieldDescription>
    </Field>
  );
}
