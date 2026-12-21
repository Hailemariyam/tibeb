import {
  Field,
  FieldDescription,
  FieldLabel,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
} from "@tibeb-ui/ui";

// Label and description on the start side, the control on the end side. Below the sm
// breakpoint each row stacks, so the form still fits a phone.
const row = "grid gap-2 py-5 first:pt-0 last:pb-0 sm:grid-cols-[minmax(0,1fr)_15rem] sm:gap-x-8";

export default function FormHorizontal() {
  return (
    <form aria-label="Store settings" className="w-full max-w-2xl divide-y">
      <Field className={row}>
        <div className="grid content-start gap-1">
          <FieldLabel>Store name</FieldLabel>
          <FieldDescription>Shown on receipts and the checkout page.</FieldDescription>
        </div>
        <Input defaultValue="Bole Spice House" />
      </Field>
      <Field className={row}>
        <div className="grid content-start gap-1">
          <FieldLabel>Receipt language</FieldLabel>
          <FieldDescription>Customers can switch it on the receipt page.</FieldDescription>
        </div>
        <Select defaultValue="am">
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="am">
              <span lang="am">አማርኛ</span> (Amharic)
            </SelectItem>
            <SelectItem value="en">English</SelectItem>
            <SelectItem value="om">
              <span lang="om">Afaan Oromoo</span> (Oromo)
            </SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <Field className={row}>
        <div className="grid content-start gap-1">
          <FieldLabel>Low-stock threshold</FieldLabel>
          <FieldDescription>Get an alert when a product drops to this many units.</FieldDescription>
        </div>
        <Input type="number" inputMode="numeric" min={0} defaultValue={10} />
      </Field>
      <Field className="flex items-center justify-between gap-8 pt-5">
        <div className="grid gap-1">
          <FieldLabel>Prices include VAT</FieldLabel>
          <FieldDescription>Adds 15% VAT at checkout when turned off.</FieldDescription>
        </div>
        <Switch defaultChecked />
      </Field>
    </form>
  );
}
