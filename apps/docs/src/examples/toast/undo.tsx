import { toast } from "@tibeb-ui/feedback";
import { Badge, Button, IconButton } from "@tibeb-ui/ui";
import { Archive } from "lucide-react";
import { useState } from "react";

interface Order {
  id: string;
  customer: string;
  total: string;
  status: "Delivered" | "Ready";
}

const initialOrders: Order[] = [
  { id: "#5821", customer: "Hana Girma", total: "ETB 1,240.00", status: "Delivered" },
  { id: "#5822", customer: "Yonas Alemu", total: "ETB 860.00", status: "Delivered" },
  { id: "#5823", customer: "Meron Tadesse", total: "ETB 2,315.00", status: "Ready" },
];

export default function ToastUndo() {
  const [orders, setOrders] = useState(initialOrders);

  function archive(order: Order) {
    setOrders((current) => current.filter((item) => item.id !== order.id));
    toast({
      title: `Order ${order.id} archived`,
      description: `${order.customer} · ${order.total}`,
      action: {
        label: "Undo",
        altText: "Restore it from the Archived orders page",
        onClick: () =>
          setOrders((current) =>
            initialOrders.filter((item) => item === order || current.includes(item)),
          ),
      },
    });
  }

  return (
    <div className="w-full max-w-md">
      <ul aria-label="Orders" className="divide-y rounded-lg border bg-surface shadow-xs">
        {orders.map((order) => (
          <li key={order.id} className="flex items-center gap-3 px-4 py-3 text-sm">
            <div className="grid min-w-0 flex-1">
              <span className="font-medium">
                {order.id} · {order.customer}
              </span>
              <span className="text-muted-foreground tabular-nums">{order.total}</span>
            </div>
            <Badge tone={order.status === "Ready" ? "info" : "success"} size="sm">
              {order.status}
            </Badge>
            <IconButton
              label={`Archive order ${order.id}`}
              variant="ghost"
              size="sm"
              onClick={() => archive(order)}
            >
              <Archive />
            </IconButton>
          </li>
        ))}
        {orders.length === 0 ? (
          <li className="flex items-center justify-between gap-3 px-4 py-3 text-sm text-muted-foreground">
            All orders archived.
            <Button variant="outline" size="sm" onClick={() => setOrders(initialOrders)}>
              Restore all
            </Button>
          </li>
        ) : null}
      </ul>
    </div>
  );
}
