import { Label, Switch } from "@tibeb-ui/ui";

export default function SwitchSizes() {
  return (
    <div className="flex flex-wrap items-center gap-8">
      <div className="flex items-center gap-2">
        <Switch id="switch-sm" size="sm" defaultChecked />
        <Label htmlFor="switch-sm">Small</Label>
      </div>
      <div className="flex items-center gap-2">
        <Switch id="switch-md" defaultChecked />
        <Label htmlFor="switch-md">Medium</Label>
      </div>
      <div className="flex items-center gap-2">
        <Switch id="switch-disabled" disabled />
        <Label htmlFor="switch-disabled">Disabled</Label>
      </div>
    </div>
  );
}
