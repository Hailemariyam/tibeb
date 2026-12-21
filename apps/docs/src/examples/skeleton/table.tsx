import { Badge, Button, Skeleton } from "@tibeb-ui/ui";
import { RotateCw } from "lucide-react";
import { useEffect, useState } from "react";

const orders = [
  { customer: "Hana Girma", id: "#5821", total: "ETB 1,240.00", status: "Paid" },
  { customer: "Abebe Kebede", id: "#5820", total: "ETB 4,069.00", status: "Due" },
  { customer: "Meron Tadesse", id: "#5819", total: "ETB 3,588.00", status: "Paid" },
];

export default function SkeletonTable() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setLoading(false), 1500);
    return () => clearTimeout(timer);
  }, [loading]);

  return (
    <div className="grid w-full max-w-md gap-3">
      <div aria-busy={loading} className="divide-y rounded-lg border bg-surface shadow-xs">
        {loading ? <span className="sr-only">Loading orders…</span> : null}
        {orders.map((order) => (
          // Each skeleton has the size of the text it replaces, so nothing jumps when it loads.
          <div key={order.id} className="flex items-center gap-3 px-4 py-3 text-sm">
            <div className="grid flex-1 gap-1">
              {loading ? (
                <Skeleton className="my-0.5 h-4 w-28" />
              ) : (
                <span className="font-medium">{order.customer}</span>
              )}
              {loading ? (
                <Skeleton className="my-0.5 h-3 w-16" />
              ) : (
                <span className="text-xs text-muted-foreground">Order {order.id}</span>
              )}
            </div>
            {loading ? (
              <Skeleton className="h-5 w-11 rounded-full" />
            ) : (
              <Badge size="sm" tone={order.status === "Paid" ? "success" : "warning"}>
                {order.status}
              </Badge>
            )}
            {loading ? (
              <Skeleton className="h-4 w-24" />
            ) : (
              <span className="w-24 text-end tabular-nums">{order.total}</span>
            )}
          </div>
        ))}
      </div>
      <Button
        variant="outline"
        size="sm"
        className="justify-self-start"
        startIcon={<RotateCw />}
        disabled={loading}
        onClick={() => setLoading(true)}
      >
        Reload
      </Button>
    </div>
  );
}
