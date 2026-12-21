import {
  Field,
  FieldLabel,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@tibeb-ui/ui";

const regions = [
  {
    name: "Africa",
    currencies: [
      { code: "ETB", name: "Ethiopian birr" },
      { code: "DJF", name: "Djiboutian franc" },
      { code: "KES", name: "Kenyan shilling" },
      { code: "NGN", name: "Nigerian naira" },
      { code: "ZAR", name: "South African rand" },
    ],
  },
  {
    name: "Middle East",
    currencies: [
      { code: "AED", name: "UAE dirham" },
      { code: "SAR", name: "Saudi riyal" },
    ],
  },
  {
    name: "Europe",
    currencies: [
      { code: "EUR", name: "Euro" },
      { code: "GBP", name: "Pound sterling" },
      { code: "CHF", name: "Swiss franc" },
    ],
  },
  {
    name: "Americas and Asia",
    currencies: [
      { code: "USD", name: "US dollar" },
      { code: "CAD", name: "Canadian dollar" },
      { code: "CNY", name: "Chinese yuan" },
      { code: "INR", name: "Indian rupee" },
    ],
  },
];

export default function SelectScrollable() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel>Invoice currency</FieldLabel>
      <Select defaultValue="ETB">
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        {/* A long list scrolls inside the popover, with scroll buttons at its ends. */}
        <SelectContent className="max-h-72">
          {regions.map((region) => (
            <SelectGroup key={region.name}>
              <SelectLabel>{region.name}</SelectLabel>
              {region.currencies.map(({ code, name }) => (
                <SelectItem key={code} value={code}>
                  <span className="font-mono text-xs text-muted-foreground">{code}</span> {name}
                </SelectItem>
              ))}
            </SelectGroup>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}
