import { Input, Label } from "@tibeb-ui/ui";

export default function InputStates() {
  return (
    <div className="grid w-full max-w-sm gap-6">
      <div className="grid gap-2">
        <Label htmlFor="tin">Tax identification number</Label>
        <Input
          id="tin"
          inputMode="numeric"
          defaultValue="00123"
          invalid
          aria-describedby="tin-error"
        />
        <p id="tin-error" className="text-sm text-destructive">
          Enter all 10 digits of the TIN.
        </p>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="account">Account number</Label>
        <Input id="account" defaultValue="1000 2345 6789" disabled />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="search-sm">Sizes</Label>
        <Input id="search-sm" size="sm" placeholder="Small" />
        <Input aria-label="Medium" placeholder="Medium (default)" />
        <Input aria-label="Large" size="lg" placeholder="Large" />
      </div>
    </div>
  );
}
