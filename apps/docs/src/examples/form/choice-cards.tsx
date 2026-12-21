import { Checkbox, Label, RadioGroup, RadioGroupItem } from "@tibeb-ui/ui";

const plans = [
  {
    value: "starter",
    title: "Starter",
    price: "Free",
    detail: "One till and daily sales reports.",
  },
  {
    value: "growth",
    title: "Growth",
    price: "ETB 450/mo",
    detail: "Up to five tills, stock alerts.",
  },
  { value: "chain", title: "Chain", price: "ETB 1,200/mo", detail: "Every branch, staff roles." },
];

const addOns = [
  { id: "qr", title: "QR payments at the till", detail: "Customers scan and pay by mobile money." },
  { id: "printer", title: "Receipt printer", detail: "Bluetooth, 58 mm, delivered in two days." },
];

// The whole card is the label, so a click anywhere picks it. The title alone names the
// control and the rest describes it, so the card is not read as one long name.
const card =
  "flex items-start gap-3 rounded-lg border bg-surface p-4 font-normal shadow-xs transition-colors hover:bg-muted/50 motion-reduce:transition-none has-data-[state=checked]:border-primary has-data-[state=checked]:bg-primary-soft/50";

export default function FormChoiceCards() {
  return (
    <form aria-label="Point of sale plan" className="grid w-full max-w-2xl gap-8">
      <fieldset className="min-w-0">
        <legend id="plan-legend" className="mb-3 font-medium">
          Plan
        </legend>
        <RadioGroup aria-labelledby="plan-legend" defaultValue="growth" className="sm:grid-cols-3">
          {plans.map((plan) => (
            <Label key={plan.value} htmlFor={`plan-${plan.value}`} className={card}>
              <RadioGroupItem
                id={`plan-${plan.value}`}
                value={plan.value}
                aria-labelledby={`plan-${plan.value}-title`}
                aria-describedby={`plan-${plan.value}-price plan-${plan.value}-detail`}
                className="mt-0.5"
              />
              <span className="grid gap-1">
                <span id={`plan-${plan.value}-title`} className="font-medium">
                  {plan.title}
                </span>
                <span id={`plan-${plan.value}-price`} className="tabular-nums">
                  {plan.price}
                </span>
                <span id={`plan-${plan.value}-detail`} className="text-muted-foreground">
                  {plan.detail}
                </span>
              </span>
            </Label>
          ))}
        </RadioGroup>
      </fieldset>
      <fieldset className="min-w-0">
        <legend className="mb-3 font-medium">Add-ons</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {addOns.map((addOn) => (
            <Label key={addOn.id} htmlFor={`addon-${addOn.id}`} className={card}>
              <Checkbox
                id={`addon-${addOn.id}`}
                defaultChecked={addOn.id === "qr"}
                aria-labelledby={`addon-${addOn.id}-title`}
                aria-describedby={`addon-${addOn.id}-detail`}
                className="mt-0.5"
              />
              <span className="grid gap-1">
                <span id={`addon-${addOn.id}-title`} className="font-medium">
                  {addOn.title}
                </span>
                <span id={`addon-${addOn.id}-detail`} className="text-muted-foreground">
                  {addOn.detail}
                </span>
              </span>
            </Label>
          ))}
        </div>
      </fieldset>
    </form>
  );
}
