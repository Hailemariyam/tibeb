import {
  Checkbox,
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
} from "@tibeb-ui/ui";
import { useId } from "react";

const subCities = [
  "Arada",
  "Bole",
  "Kirkos",
  "Kolfe Keranio",
  "Lideta",
  "Nifas Silk-Lafto",
  "Yeka",
];

export default function FormFieldset() {
  const hint = useId();
  return (
    <form aria-label="Checkout details" className="grid w-full max-w-lg gap-8">
      {/* The legend names the group; the description is read when focus enters it. */}
      <FieldSet aria-describedby={hint}>
        <FieldLegend>Delivery address</FieldLegend>
        <FieldDescription id={hint}>
          Couriers deliver inside Addis Ababa, the same day before 2 PM.
        </FieldDescription>
        <FieldGroup>
          <Field>
            <FieldLabel>Street and house number</FieldLabel>
            <Input autoComplete="address-line1" placeholder="Africa Avenue, House 214" />
          </Field>
          <div className="grid gap-5 @sm/field-group:grid-cols-[3fr_2fr]">
            <Field>
              <FieldLabel>Sub-city</FieldLabel>
              <Select defaultValue="Bole">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {subCities.map((name) => (
                    <SelectItem key={name} value={name}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel>Woreda</FieldLabel>
              <Input inputMode="numeric" placeholder="03" />
            </Field>
          </div>
          <Field>
            <FieldLabel>Landmark</FieldLabel>
            <Input placeholder="Behind Edna Mall, blue gate" />
            <FieldDescription>
              Helps the courier find you where streets have no numbers.
            </FieldDescription>
          </Field>
        </FieldGroup>
      </FieldSet>
      <Separator />
      <FieldSet>
        <FieldLegend>Receipt</FieldLegend>
        <FieldGroup className="gap-4">
          <Field orientation="horizontal">
            <Checkbox defaultChecked />
            <FieldLabel>Bill to the delivery address</FieldLabel>
            <FieldDescription>The receipt shows this address and your TIN.</FieldDescription>
          </Field>
          <Field orientation="horizontal">
            <Checkbox />
            <FieldLabel>Send an e-receipt by SMS</FieldLabel>
          </Field>
        </FieldGroup>
      </FieldSet>
    </form>
  );
}
