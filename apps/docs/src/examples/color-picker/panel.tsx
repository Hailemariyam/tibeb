import { ColorPickerPanel } from "@tibeb-ui/forms";
import { useState } from "react";

export default function ColorPickerInline() {
  const [color, setColor] = useState("#1d5fd1cc");

  return (
    <div className="grid w-full max-w-2xl items-start gap-6 sm:grid-cols-[16rem_1fr]">
      <ColorPickerPanel
        value={color}
        onValueChange={setColor}
        alpha
        swatches={["#1d5fd1", "#0a7d4f", "#c8102e", "#e8a317"]}
      />
      <figure className="m-0 grid gap-2">
        <div className="grid h-40 place-items-center rounded-lg border bg-[repeating-conic-gradient(var(--color-muted)_0%_25%,transparent_0%_50%)] bg-size-[16px_16px]">
          <span
            aria-hidden="true"
            className="h-16 w-40 rounded-md shadow-md"
            style={{ backgroundColor: color }}
          />
        </div>
        <figcaption className="text-sm text-muted-foreground">
          A map overlay color with opacity, stored as <code className="font-mono">{color}</code>.
        </figcaption>
      </figure>
    </div>
  );
}
