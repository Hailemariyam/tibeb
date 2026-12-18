import { Input, Label } from "@tibeb-ui/ui";

export default function InputExample() {
  return (
    <div className="grid w-full max-w-sm gap-2">
      <Label htmlFor="company-email" required>
        Work email
      </Label>
      <Input
        id="company-email"
        type="email"
        autoComplete="email"
        placeholder="name@company.et"
        aria-describedby="company-email-hint"
        required
      />
      <p id="company-email-hint" className="text-sm text-muted-foreground">
        We send invoices and receipts to this address.
      </p>
    </div>
  );
}
