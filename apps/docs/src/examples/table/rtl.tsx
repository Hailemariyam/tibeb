import {
  Badge,
  DirectionScope,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@tibeb-ui/ui";

const money = new Intl.NumberFormat("ar", { style: "currency", currency: "ETB" });
const count = new Intl.NumberFormat("ar");

const branches = [
  { name: "بولي", city: "أديس أبابا", orders: 1284, revenue: 312400, open: true },
  { name: "بياسا", city: "أديس أبابا", orders: 963, revenue: 228750, open: true },
  { name: "شاطئ البحيرة", city: "هواسا", orders: 742, revenue: 176300, open: true },
  { name: "تانا", city: "بحر دار", orders: 655, revenue: 149900, open: false },
  { name: "السوق", city: "أداما", orders: 518, revenue: 118200, open: true },
];

export default function TableRtl() {
  const orders = branches.reduce((sum, branch) => sum + branch.orders, 0);
  const revenue = branches.reduce((sum, branch) => sum + branch.revenue, 0);

  return (
    <DirectionScope dir="rtl" lang="ar" className="w-full">
      <Table containerClassName="rounded-xl border bg-surface">
        <TableCaption className="mt-0 border-t px-3 py-3 text-start">
          مبيعات الفروع لشهر ديسمبر
        </TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>الفرع</TableHead>
            <TableHead>المدينة</TableHead>
            <TableHead>الحالة</TableHead>
            <TableHead numeric>الطلبات</TableHead>
            <TableHead numeric>الإيرادات</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {branches.map((branch) => (
            <TableRow key={branch.name}>
              <TableHead>{branch.name}</TableHead>
              <TableCell className="text-muted-foreground">{branch.city}</TableCell>
              <TableCell>
                <Badge tone={branch.open ? "success" : "warning"} size="sm">
                  {branch.open ? "مفتوح" : "قيد التجديد"}
                </Badge>
              </TableCell>
              <TableCell numeric>{count.format(branch.orders)}</TableCell>
              <TableCell numeric>{money.format(branch.revenue)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableHead colSpan={3}>الإجمالي</TableHead>
            <TableCell numeric>{count.format(orders)}</TableCell>
            <TableCell numeric>{money.format(revenue)}</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </DirectionScope>
  );
}
