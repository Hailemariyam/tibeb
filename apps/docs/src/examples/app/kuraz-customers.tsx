import { FormField } from "@tibeb-ui/forms";
import type { CrudCardContext, CrudFormConfig } from "@tibeb-ui/pages";
import { createColumnHelper, type DataTableFacet } from "@tibeb-ui/tables";
import {
  Badge,
  Input,
  Link,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@tibeb-ui/ui";
import { formatCurrency } from "@tibeb-ui/utils";
import { z } from "zod";

export type CustomerStatus = "active" | "overdue" | "archived";

export interface Customer {
  id: string;
  name: string;
  contact: string;
  email: string;
  phone: string;
  city: string;
  status: CustomerStatus;
  /** Unpaid, in birr. */
  balance: number;
  invoices: number;
  tin: string;
  /** Customer since, as a local "YYYY-MM-DD" date. */
  since: string;
}

export const cities = [
  "Addis Ababa",
  "Adama",
  "Bahir Dar",
  "Dire Dawa",
  "Gondar",
  "Harar",
  "Hawassa",
  "Lalibela",
] as const;

const rows: Array<[string, string, string, CustomerStatus, number, number, string]> = [
  ["Selam Coffee Export", "Selam Bekele", "Addis Ababa", "active", 12_400, 18, "2024-03-11"],
  ["Abay Textiles", "Dawit Haile", "Bahir Dar", "overdue", 38_900, 26, "2023-08-02"],
  ["Tana Freight", "Liya Mekonnen", "Gondar", "active", 0, 9, "2025-01-20"],
  ["Lalibela Tours", "Yonas Alemu", "Lalibela", "active", 5_250, 7, "2025-06-14"],
  ["Harar Spice House", "Hanna Tesfaye", "Harar", "overdue", 7_800, 12, "2024-11-05"],
  ["Sheba Leather", "Bethel Assefa", "Addis Ababa", "active", 21_300, 31, "2022-05-19"],
  ["Entoto Bakery", "Samuel Tadesse", "Addis Ababa", "archived", 0, 4, "2023-02-27"],
  ["Adama Agro Supplies", "Mahlet Girma", "Adama", "active", 64_000, 22, "2024-07-08"],
  ["Kebena Lodge", "Tsion Worku", "Addis Ababa", "active", 3_600, 5, "2025-09-30"],
  ["Rift Valley Florals", "Abel Kassa", "Hawassa", "overdue", 15_750, 14, "2024-02-16"],
  ["Blue Nile Printing", "Meron Abebe", "Bahir Dar", "active", 2_100, 11, "2023-10-09"],
  ["Hawassa Fish Market", "Kidus Bekele", "Hawassa", "active", 9_950, 8, "2025-04-03"],
  ["Dire Rail Logistics", "Ruth Getachew", "Dire Dawa", "archived", 0, 3, "2022-12-01"],
  ["Merkato Hardware", "Natnael Desta", "Addis Ababa", "active", 4_480, 16, "2024-09-21"],
];

const domain = (name: string) => `${name.toLowerCase().replace(/[^a-z]+/g, "")}.example`;

export const customers: Customer[] = rows.map(
  ([name, contact, city, status, balance, invoices, since], index) => ({
    id: `cus-${String(index + 1).padStart(3, "0")}`,
    name,
    contact,
    email: `${contact.split(" ")[0]!.toLowerCase()}@${domain(name)}`,
    phone: `+251 9${String(11 + index)} ${String(200 + index * 7).padStart(3, "0")} ${String(1000 + index * 37).slice(-4)}`,
    city,
    status,
    balance,
    invoices,
    tin: String(10_000_000 + index * 1_234_567).padStart(10, "0"),
    since,
  }),
);

export const money = (value: number) =>
  formatCurrency(value, "ETB", { locale: "en-GB", maximumFractionDigits: 0 });

const statusText: Record<CustomerStatus, string> = {
  active: "Active",
  overdue: "Overdue",
  archived: "Archived",
};
const statusTone = { active: "success", overdue: "warning", archived: "neutral" } as const;

export function StatusBadge({ status }: { status: CustomerStatus }) {
  return (
    <Badge tone={statusTone[status]} appearance="soft" size="sm">
      {statusText[status]}
    </Badge>
  );
}

const column = createColumnHelper<Customer>();

// Built once at module level, so cells keep their state between renders.
export const customerColumns = [
  column.accessor("name", {
    header: "Customer",
    cell: (info) => (
      <div className="grid min-w-0 gap-0.5">
        <Link href={`/customers/${info.row.original.id}`} className="font-medium">
          {info.getValue()}
        </Link>
        <span className="text-xs text-muted-foreground">{info.row.original.email}</span>
      </div>
    ),
  }),
  column.accessor("city", { header: "City" }),
  column.accessor("status", {
    header: "Status",
    enableGlobalFilter: false,
    cell: (info) => <StatusBadge status={info.getValue()} />,
    meta: { exportValue: (row) => statusText[row.status] },
  }),
  column.accessor("invoices", { header: "Invoices", meta: { align: "end" } }),
  column.accessor("balance", {
    header: "Balance",
    meta: { align: "end", className: "tabular-nums" },
    cell: (info) => money(info.getValue()),
  }),
];

export const customerFacets: DataTableFacet[] = [
  {
    columnId: "status",
    title: "Status",
    options: (Object.keys(statusText) as CustomerStatus[]).map((value) => ({
      value,
      label: statusText[value],
    })),
  },
  {
    columnId: "city",
    title: "City",
    options: cities.map((city) => ({ value: city, label: city })),
  },
];

export function CustomerCard(customer: Customer, { checkbox, menu }: CrudCardContext) {
  return (
    <article
      aria-label={customer.name}
      className="relative grid gap-4 rounded-xl border bg-surface p-4 text-surface-foreground shadow-xs"
    >
      <div className="flex items-start gap-3">
        {checkbox}
        <div className="grid min-w-0 flex-1 gap-0.5">
          <Link href={`/customers/${customer.id}`} className="truncate font-medium">
            {customer.name}
          </Link>
          <p className="text-sm text-muted-foreground">
            {customer.contact} · {customer.city}
          </p>
        </div>
        <div className="-me-2 -mt-1">{menu}</div>
      </div>
      <div className="flex items-end justify-between gap-3">
        <div className="grid gap-0.5">
          <p className="text-xs text-muted-foreground">Balance</p>
          <p className="font-heading text-lg font-semibold tabular-nums">
            {money(customer.balance)}
          </p>
        </div>
        <StatusBadge status={customer.status} />
      </div>
    </article>
  );
}

export const customerSchema = z.object({
  name: z.string().trim().min(2, "Enter the business name"),
  contact: z.string().trim().min(2, "Enter the person you deal with"),
  email: z.email("Enter an email like name@example.com"),
  phone: z.string().trim(),
  city: z.string().min(1, "Choose a city"),
  tin: z.union([z.literal(""), z.string().regex(/^\d{10}$/, "A TIN has 10 digits")]),
});

export const customerForm: CrudFormConfig<Customer, typeof customerSchema> = {
  schema: customerSchema,
  defaultValues: { name: "", contact: "", email: "", phone: "", city: "", tin: "" },
  toValues: (customer) => ({
    name: customer.name,
    contact: customer.contact,
    email: customer.email,
    phone: customer.phone,
    city: customer.city,
    tin: customer.tin,
  }),
  description: ({ mode }) =>
    mode === "create"
      ? "Invoices go to the email address. You can add more contacts later."
      : "Changes apply to new invoices; sent invoices keep their details.",
  fields: ({ form }) => (
    <>
      <FormField
        control={form.control}
        name="name"
        label="Business name"
        required
        render={({ field }) => <Input autoComplete="organization" {...field} />}
      />
      <FormField
        control={form.control}
        name="contact"
        label="Contact person"
        required
        render={({ field }) => <Input autoComplete="name" {...field} />}
      />
      <FormField
        control={form.control}
        name="email"
        label="Email"
        required
        render={({ field }) => <Input type="email" autoComplete="email" {...field} />}
      />
      <FormField
        control={form.control}
        name="phone"
        label="Phone"
        render={({ field }) => <Input type="tel" autoComplete="tel" {...field} />}
      />
      <FormField
        control={form.control}
        name="city"
        label="City"
        required
        render={({ field: { value, onChange, onBlur, ref, name, disabled } }) => (
          <Select value={value} onValueChange={onChange} name={name} disabled={disabled}>
            <SelectTrigger ref={ref} onBlur={onBlur}>
              <SelectValue placeholder="Choose a city" />
            </SelectTrigger>
            <SelectContent>
              {cities.map((city) => (
                <SelectItem key={city} value={city}>
                  {city}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      />
      <FormField
        control={form.control}
        name="tin"
        label="Tax ID (TIN)"
        description="Ten digits. Printed on invoices when given."
        render={({ field }) => <Input inputMode="numeric" {...field} />}
      />
    </>
  ),
};
