import { Label, Switch } from "@tibeb-ui/ui";

const settings = [
  {
    id: "order-updates",
    title: "Order updates",
    detail: "Get a message when an order ships or is delivered.",
    on: true,
  },
  {
    id: "low-stock",
    title: "Low stock alerts",
    detail: "Warn me when a product drops below 10 units.",
    on: true,
  },
  { id: "marketing", title: "Product news", detail: "At most one email a month.", on: false },
];

export default function SwitchSettings() {
  return (
    <ul className="w-full max-w-md divide-y rounded-xl border bg-surface">
      {settings.map((setting) => (
        <li key={setting.id} className="flex items-center justify-between gap-4 p-4">
          <div className="grid gap-1">
            <Label htmlFor={setting.id}>{setting.title}</Label>
            <p id={`${setting.id}-detail`} className="text-sm text-muted-foreground">
              {setting.detail}
            </p>
          </div>
          <Switch
            id={setting.id}
            defaultChecked={setting.on}
            aria-describedby={`${setting.id}-detail`}
          />
        </li>
      ))}
    </ul>
  );
}
