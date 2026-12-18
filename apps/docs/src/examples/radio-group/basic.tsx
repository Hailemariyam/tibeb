import { formatCurrency } from "@tibeb-ui/utils";
import { Label, RadioGroup, RadioGroupItem } from "@tibeb-ui/ui";

const options = [
  { value: "standard", title: "Standard", detail: "3–5 business days", price: 0 },
  { value: "express", title: "Express", detail: "Next business day", price: 250 },
  { value: "same-day", title: "Same day", detail: "Addis Ababa only, order by 11:00", price: 450 },
];

export default function RadioGroupExample() {
  return (
    <fieldset className="w-full max-w-sm">
      <legend id="delivery-legend" className="mb-3 text-sm font-medium">
        Delivery speed
      </legend>
      <RadioGroup aria-labelledby="delivery-legend" defaultValue="standard" name="delivery">
        {options.map((option) => (
          <div key={option.value} className="flex items-start gap-3">
            <RadioGroupItem
              id={`delivery-${option.value}`}
              value={option.value}
              aria-describedby={`delivery-${option.value}-detail`}
              className="mt-0.5"
            />
            <div className="grid flex-1 gap-0.5">
              <Label htmlFor={`delivery-${option.value}`}>
                {option.title}
                <span className="ms-auto font-normal text-muted-foreground tabular-nums">
                  {option.price === 0 ? "Free" : formatCurrency(option.price, "ETB")}
                </span>
              </Label>
              <p id={`delivery-${option.value}-detail`} className="text-sm text-muted-foreground">
                {option.detail}
              </p>
            </div>
          </div>
        ))}
      </RadioGroup>
    </fieldset>
  );
}
