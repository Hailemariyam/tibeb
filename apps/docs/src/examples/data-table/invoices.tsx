import { createColumnHelper, DataTable } from "@tibeb-ui/tables";
import {
  Badge,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  IconButton,
} from "@tibeb-ui/ui";
import { formatCurrency, formatDate } from "@tibeb-ui/utils";
import {
  CheckCheck,
  CircleAlert,
  CircleCheck,
  CircleDashed,
  Clock,
  MoreHorizontal,
  Plus,
  Send,
} from "lucide-react";
import { useState } from "react";

type Status = "paid" | "pending" | "overdue" | "draft";

interface Invoice {
  id: string;
  customer: string;
  city: string;
  issued: string;
  status: Status;
  amount: number;
}

const customers: Array<[string, string]> = [
  ["Selam Coffee Export", "Addis Ababa"],
  ["Abay Textiles", "Bahir Dar"],
  ["Tana Logistics", "Bahir Dar"],
  ["Lalibela Heritage Tours", "Lalibela"],
  ["Harar Spice House", "Harar"],
  ["Sidama Highland Coffee", "Hawassa"],
  ["Adama Agro Supplies", "Adama"],
  ["Gondar Leather Works", "Gondar"],
  ["Merkato Electronics", "Addis Ababa"],
  ["Mekelle Cement Traders", "Mekelle"],
];
const statuses: Status[] = ["paid", "pending", "paid", "overdue", "paid", "draft", "pending"];

// 42 invoices from the last quarter, deterministic so the example looks the same each visit.
const initialInvoices: Invoice[] = Array.from({ length: 42 }, (_, index) => {
  const [customer, city] = customers[(index * 7) % customers.length]!;
  const day = new Date(Date.UTC(2026, 9, 1 + ((index * 17) % 74)));
  return {
    id: `INV-${1001 + index}`,
    customer,
    city,
    issued: day.toISOString().slice(0, 10),
    status: statuses[index % statuses.length]!,
    amount: 4_500 + ((index * 104_729) % 185_000),
  };
});

const statusOptions = [
  { label: "Paid", value: "paid", icon: <CircleCheck aria-hidden="true" /> },
  { label: "Pending", value: "pending", icon: <Clock aria-hidden="true" /> },
  { label: "Overdue", value: "overdue", icon: <CircleAlert aria-hidden="true" /> },
  { label: "Draft", value: "draft", icon: <CircleDashed aria-hidden="true" /> },
];
const statusTone = {
  paid: "success",
  pending: "info",
  overdue: "warning",
  draft: "neutral",
} as const;
const cityOptions = [...new Set(customers.map(([, city]) => city))]
  .sort()
  .map((city) => ({ label: city, value: city }));

const column = createColumnHelper<Invoice>();

function withPaid(invoices: Invoice[], ids: string[]): Invoice[] {
  return invoices.map((invoice) =>
    ids.includes(invoice.id) ? { ...invoice, status: "paid" } : invoice,
  );
}

/** Columns are built once: cell renderers must keep one identity across renders. */
function invoiceColumns(onMarkPaid: (ids: string[]) => void) {
  return [
    column.accessor("id", {
      header: "Invoice",
      cell: (info) => <span className="font-medium">{info.getValue()}</span>,
    }),
    column.accessor("customer", { header: "Customer" }),
    column.accessor("city", { header: "City" }),
    column.accessor("issued", {
      header: "Issued",
      cell: (info) =>
        formatDate(info.getValue(), { locale: "en-US", dateStyle: "medium", timeZone: "UTC" }),
    }),
    column.accessor("status", {
      header: "Status",
      enableGlobalFilter: false,
      cell: (info) => {
        const option = statusOptions.find((choice) => choice.value === info.getValue());
        return (
          <Badge tone={statusTone[info.getValue()]} appearance="soft">
            {option?.icon}
            {option?.label}
          </Badge>
        );
      },
    }),
    column.accessor("amount", {
      header: "Amount",
      meta: { align: "end" },
      cell: (info) => (
        <span className="tabular-nums">
          {formatCurrency(info.getValue(), "ETB", { locale: "en-US" })}
        </span>
      ),
    }),
    column.display({
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      meta: { title: "Actions", className: "w-12" },
      enableHiding: false,
      cell: (info) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <IconButton size="sm" label={`Actions for ${info.row.original.id}`}>
              <MoreHorizontal />
            </IconButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>Open invoice</DropdownMenuItem>
            <DropdownMenuItem>Send reminder</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => onMarkPaid([info.row.original.id])}>
              Mark as paid
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    }),
  ];
}

export default function DataTableInvoices() {
  const [invoices, setInvoices] = useState(initialInvoices);

  const markPaid = (ids: string[]) => setInvoices((current) => withPaid(current, ids));
  const [columns] = useState(() => invoiceColumns(markPaid));

  return (
    <DataTable
      className="w-full"
      caption="Invoices issued this quarter"
      columns={columns}
      data={invoices}
      getRowId={(invoice) => invoice.id}
      getRowLabel={(invoice) => invoice.id}
      initialSorting={[{ id: "issued", desc: true }]}
      searchable
      labels={{ searchPlaceholder: "Search invoices or customers…" }}
      facets={[
        { columnId: "status", title: "Status", options: statusOptions },
        { columnId: "city", title: "City", options: cityOptions },
      ]}
      selectable
      bulkActions={(rows, clear) => (
        <>
          <Button size="sm" variant="outline" startIcon={<Send />}>
            Send {rows.length === 1 ? "reminder" : "reminders"}
          </Button>
          <Button
            size="sm"
            startIcon={<CheckCheck />}
            onClick={() => {
              markPaid(rows.map((row) => row.id));
              clear();
            }}
          >
            Mark as paid
          </Button>
        </>
      )}
      toolbar={
        <Button size="sm" startIcon={<Plus />}>
          New invoice
        </Button>
      }
      exportOptions={{ filename: "invoices-q4-2026" }}
      columnOrdering
      densityControl
      locale="en-US"
    />
  );
}
