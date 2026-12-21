import { Label, RadioGroup, RadioGroupItem } from "@tibeb-ui/ui";
import { formatCurrency } from "@tibeb-ui/utils";
import { Bike, Truck, Zap } from "lucide-react";

const options = [
  { value: "standard", icon: Truck, title: "Standard", detail: "3–5 business days", price: 0 },
  { value: "express", icon: Bike, title: "Express", detail: "Next business day", price: 250 },
  {
    value: "same-day",
    icon: Zap,
    title: "Same day",
    detail: "Addis Ababa only, order by 11:00",
    price: 450,
  },
];

export default function RadioGroupExample() {
  return (
    <fieldset className="w-full max-w-md min-w-0">
      <legend id="delivery-legend" className="font-medium">
        Delivery speed
      </legend>
      <p className="mt-1 mb-3 text-sm text-muted-foreground">Order total: ETB 3,480.00</p>
      <RadioGroup aria-labelledby="delivery-legend" defaultValue="express" name="delivery">
        {options.map(({ value, icon: Icon, title, detail, price }) => (
          // The row is the label, so a click anywhere chooses the option.
          <Label
            key={value}
            htmlFor={`delivery-${value}`}
            className="flex items-center gap-3 rounded-lg border bg-surface p-3.5 font-normal shadow-xs transition-colors hover:bg-muted/50 motion-reduce:transition-none has-data-[state=checked]:border-primary has-data-[state=checked]:bg-primary-soft/50"
          >
            <RadioGroupItem
              id={`delivery-${value}`}
              value={value}
              aria-labelledby={`delivery-${value}-title`}
              aria-describedby={`delivery-${value}-price delivery-${value}-detail`}
            />
            <Icon aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
            <span className="grid flex-1 gap-0.5">
              <span id={`delivery-${value}-title`} className="font-medium">
                {title}
              </span>
              <span id={`delivery-${value}-detail`} className="text-muted-foreground">
                {detail}
              </span>
            </span>
            <span id={`delivery-${value}-price`} className="font-medium tabular-nums">
              {price === 0 ? "Free" : formatCurrency(price, "ETB")}
            </span>
          </Label>
        ))}
      </RadioGroup>
    </fieldset>
  );
}
