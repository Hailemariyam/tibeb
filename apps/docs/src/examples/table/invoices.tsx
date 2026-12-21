import {
  Badge,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  type BadgeTone,
} from "@tibeb-ui/ui";

const birr = new Intl.NumberFormat("en-ET", { style: "currency", currency: "ETB" });

const status: Record<string, { label: string; tone: BadgeTone }> = {
  paid: { label: "Paid", tone: "success" },
  pending: { label: "Pending", tone: "warning" },
  overdue: { label: "Overdue", tone: "destructive" },
};

const invoices = [
  {
    id: "INV-2041",
    customer: "Lakeside Foods",
    city: "Hawassa",
    state: "paid",
    method: "Bank transfer",
    amount: 48250,
  },
  {
    id: "INV-2042",
    customer: "Abay Loom Cooperative",
    city: "Bahir Dar",
    state: "pending",
    method: "Mobile money",
    amount: 12900,
  },
  {
    id: "INV-2043",
    customer: "Tsehay Bakery",
    city: "Addis Ababa",
    state: "paid",
    method: "Cash",
    amount: 7480.5,
  },
  {
    id: "INV-2044",
    customer: "Fasil Castle Tours",
    city: "Gondar",
    state: "overdue",
    method: "Bank transfer",
    amount: 21300,
  },
  {
    id: "INV-2045",
    customer: "Merkato Spice Traders",
    city: "Addis Ababa",
    state: "paid",
    method: "Mobile money",
    amount: 15675,
  },
];

export default function TableInvoices() {
  const total = invoices.reduce((sum, invoice) => sum + invoice.amount, 0);

  return (
    <Table containerClassName="rounded-xl border bg-surface shadow-xs">
      <TableCaption className="mt-0 border-t px-3 py-3 text-start">
        Invoices issued in December. Amounts include VAT.
      </TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Invoice</TableHead>
          <TableHead>Customer</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="hidden md:table-cell">Method</TableHead>
          <TableHead numeric>Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {invoices.map((invoice) => (
          <TableRow key={invoice.id}>
            <TableHead className="tabular-nums">{invoice.id}</TableHead>
            <TableCell>
              <div className="font-medium">{invoice.customer}</div>
              <div className="text-xs text-muted-foreground">{invoice.city}</div>
            </TableCell>
            <TableCell>
              <Badge tone={status[invoice.state]?.tone} size="sm">
                {status[invoice.state]?.label}
              </Badge>
            </TableCell>
            <TableCell className="hidden text-muted-foreground md:table-cell">
              {invoice.method}
            </TableCell>
            <TableCell numeric>{birr.format(invoice.amount)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableHead colSpan={3}>Total</TableHead>
          <TableCell className="hidden md:table-cell" />
          <TableCell numeric>{birr.format(total)}</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}
