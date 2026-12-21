import { Pagination } from "@tibeb-ui/navigation";
import { Badge } from "@tibeb-ui/ui";
import { formatCurrency, formatNumber } from "@tibeb-ui/utils";
import { useState } from "react";

const TOTAL_ORDERS = 1_284;
const PAGE_SIZE = 5;
const totalPages = Math.ceil(TOTAL_ORDERS / PAGE_SIZE);
const customers = ["Hana Girma", "Abebe Kebede", "Meron Tadesse", "Yonas Alemu", "Selam Tesfaye"];

// Stand-in for a server request: the orders on one page.
function getOrders(page: number) {
  const first = (page - 1) * PAGE_SIZE;
  return Array.from({ length: Math.min(PAGE_SIZE, TOTAL_ORDERS - first) }, (_, index) => {
    const number = first + index;
    return {
      id: `#${String(9000 - number)}`,
      customer: customers[number % customers.length],
      total: 350 + ((number * 7919) % 4200),
      paid: number % 3 !== 1,
    };
  });
}

export default function PaginationExample() {
  const [page, setPage] = useState(1);
  const orders = getOrders(page);
  const first = (page - 1) * PAGE_SIZE + 1;
  const last = first + orders.length - 1;

  return (
    <div className="w-full max-w-xl overflow-hidden rounded-lg border bg-surface shadow-xs">
      <ul aria-label="Orders" className="divide-y text-sm">
        {orders.map((order) => (
          <li key={order.id} className="flex items-center gap-3 px-4 py-2.5">
            <span className="grid min-w-0 flex-1">
              <span className="truncate font-medium">{order.customer}</span>
              <span className="text-xs text-muted-foreground tabular-nums">Order {order.id}</span>
            </span>
            <Badge size="sm" tone={order.paid ? "success" : "warning"}>
              {order.paid ? "Paid" : "Due"}
            </Badge>
            <span className="shrink-0 text-end tabular-nums sm:w-28">
              {formatCurrency(order.total, "ETB")}
            </span>
          </li>
        ))}
      </ul>
      <div className="flex flex-col items-center gap-2 border-t px-4 py-3 sm:flex-row sm:justify-between">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {formatNumber(first)}–{formatNumber(last)} of {formatNumber(TOTAL_ORDERS)} orders
        </p>
        <Pagination
          totalPages={totalPages}
          page={page}
          onPageChange={setPage}
          siblingCount={0}
          size="sm"
        />
      </div>
    </div>
  );
}
