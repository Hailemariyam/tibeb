import { Combobox, type ComboboxOption } from "@tibeb-ui/forms";
import { Field, FieldDescription, FieldLabel } from "@tibeb-ui/ui";
import { useRef, useState } from "react";

// Stands in for a customer search endpoint.
const customers: ComboboxOption[] = [
  {
    value: "C-1042",
    label: "Abebe Kebede Trading PLC",
    description: "TIN 0012345678 · Addis Ababa",
  },
  { value: "C-1107", label: "Selam Coffee Export", description: "TIN 0023456781 · Jimma" },
  { value: "C-1188", label: "Tsehay Textiles", description: "TIN 0034567812 · Bahir Dar" },
  { value: "C-1203", label: "Lalibela Tour & Travel", description: "TIN 0045678123 · Lalibela" },
  { value: "C-1250", label: "Hawassa Fresh Dairy", description: "TIN 0056781234 · Hawassa" },
  { value: "C-1311", label: "Rift Valley Logistics", description: "TIN 0067812345 · Adama" },
  { value: "C-1342", label: "Mekdes Pharmacy", description: "TIN 0078123456 · Dire Dawa" },
];

function searchCustomers(query: string): Promise<ComboboxOption[]> {
  const term = query.trim().toLowerCase();
  return new Promise((resolve) =>
    setTimeout(
      () =>
        resolve(
          customers.filter(
            (customer) =>
              customer.label.toLowerCase().includes(term) ||
              customer.description?.toLowerCase().includes(term),
          ),
        ),
      450,
    ),
  );
}

export default function ComboboxAsync() {
  const [customer, setCustomer] = useState<string | null>(null);
  const [options, setOptions] = useState<ComboboxOption[]>(customers.slice(0, 4));
  const [loading, setLoading] = useState(false);
  const latest = useRef(0);

  async function search(query: string) {
    const request = ++latest.current;
    setLoading(true);
    const results = await searchCustomers(query);
    // Ignore answers to searches the user has already typed past.
    if (request !== latest.current) return;
    setOptions(results);
    setLoading(false);
  }

  return (
    <Field className="w-full max-w-sm">
      <FieldLabel>Bill to</FieldLabel>
      <Combobox
        options={options}
        value={customer}
        onValueChange={setCustomer}
        onSearchChange={(query) => void search(query)}
        shouldFilter={false}
        loading={loading}
        loadingText="Searching customers…"
        placeholder="Search for a customer"
        searchPlaceholder="Name or TIN…"
        searchLabel="Search customers"
        emptyText="No customer matches. Check the spelling or TIN."
      />
      <FieldDescription>Results come from the server as you type.</FieldDescription>
    </Field>
  );
}
