import { ColorPicker, type ColorSwatch } from "@tibeb-ui/forms";
import { Field, FieldDescription, FieldLabel } from "@tibeb-ui/ui";
import { useState } from "react";

const palette: ColorSwatch[] = [
  { value: "#1d5fd1", label: "Abay blue" },
  { value: "#0a7d4f", label: "Enset green" },
  { value: "#c8102e", label: "Meskel red" },
  { value: "#e8a317", label: "Adey gold" },
  { value: "#6a4ce2", label: "Jacaranda purple" },
  { value: "#3f3a36", label: "Coffee brown" },
  { value: "#0f766e", label: "Tana teal" },
  { value: "#f2f0eb", label: "Netela white" },
];

export default function ColorPickerBrand() {
  const [color, setColor] = useState<string | null>("#0a7d4f");

  return (
    <div className="grid w-full max-w-md gap-4">
      <Field>
        <FieldLabel>Branch accent color</FieldLabel>
        <ColorPicker value={color} onValueChange={setColor} swatches={palette} name="accent" />
        <FieldDescription>Used on the branch's page header and receipts.</FieldDescription>
      </Field>
      <div
        className="flex items-center gap-3 rounded-lg border p-3"
        style={{ borderColor: color ?? undefined }}
      >
        <span
          aria-hidden="true"
          className="size-10 shrink-0 rounded-md"
          style={{ backgroundColor: color ?? "transparent" }}
        />
        <div className="grid">
          <span className="text-sm font-medium">Bole branch</span>
          <span className="text-xs text-muted-foreground">Preview of the header accent</span>
        </div>
      </div>
    </div>
  );
}
