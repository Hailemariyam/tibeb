import { Checkbox, Label } from "@tibeb-ui/ui";
import { Banknote, CreditCard, Landmark, Smartphone } from "lucide-react";

const methods = [
  { id: "card", icon: CreditCard, title: "Cards", detail: "Debit and credit, 1.5% per payment." },
  {
    id: "mobile",
    icon: Smartphone,
    title: "Mobile money",
    detail: "QR or USSD, 0.8% per payment.",
  },
  {
    id: "bank",
    icon: Landmark,
    title: "Bank transfer",
    detail: "Free, settles in one working day.",
  },
  {
    id: "cash",
    icon: Banknote,
    title: "Cash on delivery",
    detail: "Addis Ababa orders under ETB 10,000.",
  },
];

export default function CheckboxCards() {
  return (
    <fieldset className="w-full max-w-xl min-w-0">
      <legend className="font-medium">Payment methods at checkout</legend>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {methods.map(({ id, icon: Icon, title, detail }) => (
          // The card is the label, so a click anywhere toggles the box.
          <Label
            key={id}
            htmlFor={`method-${id}`}
            className="flex items-start gap-3 rounded-lg border bg-surface p-4 font-normal shadow-xs transition-colors hover:bg-muted/50 motion-reduce:transition-none has-data-[state=checked]:border-primary has-data-[state=checked]:bg-primary-soft/50"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-md border bg-background text-muted-foreground">
              <Icon aria-hidden="true" className="size-4" />
            </span>
            <span className="grid flex-1 gap-1">
              <span id={`method-${id}-title`} className="font-medium">
                {title}
              </span>
              <span id={`method-${id}-detail`} className="text-muted-foreground">
                {detail}
              </span>
            </span>
            <Checkbox
              id={`method-${id}`}
              defaultChecked={id !== "cash"}
              aria-labelledby={`method-${id}-title`}
              aria-describedby={`method-${id}-detail`}
            />
          </Label>
        ))}
      </div>
    </fieldset>
  );
}
