import { Field, FieldDescription, FieldLabel, Switch } from "@tibeb-ui/ui";
import { BellRing, PackageCheck, Sparkles } from "lucide-react";

const settings = [
  {
    icon: PackageCheck,
    title: "Order updates",
    detail: "Get a message when an order ships or is delivered.",
    on: true,
  },
  {
    icon: BellRing,
    title: "Low stock alerts",
    detail: "Warn me when a product drops below 10 units.",
    on: true,
  },
  { icon: Sparkles, title: "Product news", detail: "At most one email a month.", on: false },
];

export default function SwitchSettings() {
  return (
    <section aria-labelledby="notify-title" className="w-full max-w-md">
      <h3 id="notify-title" className="font-medium">
        Notifications
      </h3>
      <p className="mt-1 text-sm text-muted-foreground">Changes save as soon as you make them.</p>
      <div className="mt-4 divide-y rounded-lg border bg-surface shadow-xs">
        {settings.map(({ icon: Icon, title, detail, on }) => (
          // A Field connects the label and description to the switch.
          <Field key={title} className="flex items-start gap-3 p-4">
            <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <div className="grid flex-1 gap-1">
              <FieldLabel>{title}</FieldLabel>
              <FieldDescription>{detail}</FieldDescription>
            </div>
            <Switch defaultChecked={on} />
          </Field>
        ))}
      </div>
    </section>
  );
}
