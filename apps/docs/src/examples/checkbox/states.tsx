import { Checkbox, Label } from "@tibeb-ui/ui";

export default function CheckboxStates() {
  return (
    <div className="grid gap-4">
      <div className="flex items-center gap-2.5">
        <Checkbox id="terms" invalid aria-describedby="terms-error" />
        <Label htmlFor="terms">I accept the merchant agreement</Label>
      </div>
      <p id="terms-error" className="-mt-2 ps-6.5 text-sm text-destructive">
        Accept the agreement to continue.
      </p>
      <div className="flex items-center gap-2.5">
        <Checkbox id="locked" defaultChecked disabled />
        <Label htmlFor="locked">Two-factor authentication (required by your admin)</Label>
      </div>
      <div className="flex items-center gap-2.5">
        <Checkbox id="large" size="md" defaultChecked />
        <Label htmlFor="large">Larger size</Label>
      </div>
    </div>
  );
}
