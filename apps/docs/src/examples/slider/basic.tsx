import { Field, FieldDescription, FieldLabel, Slider } from "@tibeb-ui/ui";
import { formatCurrency } from "@tibeb-ui/utils";
import { useState } from "react";

const birr = (value = 0) => formatCurrency(value, "ETB", { maximumFractionDigits: 0 });

export default function SliderExample() {
  const [discount, setDiscount] = useState([15]);
  const [price, setPrice] = useState([1_500, 6_000]);

  return (
    <div className="grid w-full max-w-sm gap-8">
      {/* Inside a Field the label names the thumb and the description is read with it. */}
      <Field>
        <div className="flex items-baseline justify-between gap-4">
          <FieldLabel>Holiday discount</FieldLabel>
          <output className="text-sm text-muted-foreground tabular-nums">{discount[0]}%</output>
        </div>
        <Slider
          value={discount}
          onValueChange={setDiscount}
          max={50}
          step={5}
          getValueText={(value) => `${value}%`}
        />
        <FieldDescription>Applied to every product in the Timket sale.</FieldDescription>
      </Field>
      <Field>
        <div className="flex items-baseline justify-between gap-4">
          <FieldLabel>Price range</FieldLabel>
          <output className="text-sm text-muted-foreground tabular-nums">
            {birr(price[0])} – {birr(price[1])}
          </output>
        </div>
        <Slider
          value={price}
          onValueChange={setPrice}
          max={10_000}
          step={250}
          minStepsBetweenThumbs={2}
          thumbLabels={["Minimum price", "Maximum price"]}
          getValueText={birr}
        />
      </Field>
    </div>
  );
}
