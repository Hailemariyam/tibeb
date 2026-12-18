import { Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@tibeb-ui/ui";

const currencies = ["ETB", "USD", "EUR", "KES"];

export default function SelectStates() {
  return (
    <div className="grid w-full max-w-xs gap-6">
      <div className="grid gap-2">
        <Label htmlFor="payout-currency">Payout currency</Label>
        <Select>
          <SelectTrigger id="payout-currency" invalid aria-describedby="payout-currency-error">
            <SelectValue placeholder="Select a currency" />
          </SelectTrigger>
          <SelectContent>
            {currencies.map((code) => (
              <SelectItem key={code} value={code}>
                {code}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p id="payout-currency-error" className="text-sm text-destructive">
          Choose the currency for your payouts.
        </p>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="report-currency">Reporting currency</Label>
        <Select defaultValue="ETB" disabled>
          <SelectTrigger id="report-currency" size="sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ETB">ETB</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
