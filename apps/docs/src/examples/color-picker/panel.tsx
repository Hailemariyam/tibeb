import { ColorPickerPanel } from "@tibeb-ui/forms";
import { useState } from "react";

export default function ColorPickerInline() {
  const [color, setColor] = useState("#1d5fd1cc");

  return (
    <div className="grid w-full max-w-2xl items-start gap-6 sm:grid-cols-[17rem_1fr]">
      <div className="rounded-lg border bg-surface p-3 shadow-xs">
        <ColorPickerPanel
          value={color}
          onValueChange={setColor}
          alpha
          swatches={[
            { value: "#1d5fd1", label: "Abay blue" },
            { value: "#0a7d4f", label: "Enset green" },
            { value: "#c8102e", label: "Meskel red" },
            { value: "#e8a317", label: "Adey gold" },
            { value: "#6a4ce2", label: "Jacaranda purple" },
          ]}
        />
      </div>
      <figure className="m-0 grid gap-2">
        {/* Map grid lines show through the fill, so the opacity is visible. */}
        <div className="relative h-48 overflow-hidden rounded-lg border bg-muted bg-[linear-gradient(var(--color-border)_1px,transparent_1px),linear-gradient(90deg,var(--color-border)_1px,transparent_1px)] bg-size-[1.5rem_1.5rem]">
          <span
            aria-hidden="true"
            className="absolute inset-x-[12%] top-6 bottom-8 rounded-[42%_58%_48%_52%/55%_45%_55%_45%] border-2"
            style={{ backgroundColor: color, borderColor: color.slice(0, 7) }}
          />
        </div>
        <figcaption className="text-sm text-muted-foreground">
          Bole delivery zone fill, stored as <code className="font-mono">{color}</code>.
        </figcaption>
      </figure>
    </div>
  );
}
