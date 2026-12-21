import { Field, FieldLabel, Slider } from "@tibeb-ui/ui";
import { formatCurrency } from "@tibeb-ui/utils";
import { useState } from "react";

const tips = [0, 5, 10, 15, 20];
const subtotal = 1_240;

export default function SliderSteps() {
  const [tip, setTip] = useState([10]);
  const percent = tip[0] ?? 0;
  const amountFor = (value: number) => formatCurrency((subtotal * value) / 100, "ETB");

  return (
    <Field className="w-full max-w-sm">
      <div className="flex items-baseline justify-between gap-4">
        <FieldLabel>Tip for the courier</FieldLabel>
        <output className="text-sm font-medium tabular-nums">{amountFor(percent)}</output>
      </div>
      <Slider
        value={tip}
        onValueChange={setTip}
        max={20}
        step={5}
        getValueText={(value) => `${value}%, ${amountFor(value)}`}
      />
      {/* Marks under the track, one per step. The thumb announces its value itself. */}
      <div aria-hidden="true" className="flex justify-between px-2 text-xs text-muted-foreground">
        {tips.map((value) => (
          <span key={value} className="flex w-0 flex-col items-center gap-1 tabular-nums">
            <span className="h-1.5 w-px bg-muted-foreground/40" />
            {value}%
          </span>
        ))}
      </div>
    </Field>
  );
}
