import { Slider } from "@tibeb-ui/ui";
import { formatCurrency } from "@tibeb-ui/utils";
import { useState } from "react";

export default function SliderExample() {
  const [discount, setDiscount] = useState([15]);
  const [price, setPrice] = useState([1_500, 6_000]);

  return (
    <div className="grid w-full max-w-sm gap-8">
      <div className="grid gap-3">
        <div className="flex justify-between text-sm">
          <span id="discount-label" className="font-medium">
            Discount
          </span>
          <output className="text-muted-foreground tabular-nums">{discount[0]}%</output>
        </div>
        <Slider
          aria-labelledby="discount-label"
          value={discount}
          onValueChange={setDiscount}
          max={50}
          step={5}
        />
      </div>
      <div className="grid gap-3">
        <div className="flex justify-between text-sm">
          <span className="font-medium">Price range</span>
          <output className="text-muted-foreground tabular-nums">
            {formatCurrency(price[0] ?? 0, "ETB", { maximumFractionDigits: 0 })} –{" "}
            {formatCurrency(price[1] ?? 0, "ETB", { maximumFractionDigits: 0 })}
          </output>
        </div>
        <Slider
          value={price}
          onValueChange={setPrice}
          min={0}
          max={10_000}
          step={250}
          minStepsBetweenThumbs={2}
          thumbLabels={["Minimum price", "Maximum price"]}
        />
      </div>
    </div>
  );
}
