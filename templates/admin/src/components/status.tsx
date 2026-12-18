import type { Tone } from "@tibeb-ui/core";
import { Badge } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import {
  CircleCheck,
  CircleDashed,
  CircleX,
  Clock3,
  CreditCard,
  PackageOpen,
  Truck,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import type { CustomerSegment, OrderStatus, Product } from "../data/types.js";

export const orderStatusMeta: Record<
  OrderStatus,
  { label: string; tone: Tone; icon: LucideIcon; description: string }
> = {
  pending: {
    label: "Awaiting payment",
    tone: "warning",
    icon: Clock3,
    description: "Placed, payment not yet confirmed.",
  },
  paid: {
    label: "Paid",
    tone: "info",
    icon: CreditCard,
    description: "Payment confirmed, ready to pick.",
  },
  processing: {
    label: "Packing",
    tone: "primary",
    icon: PackageOpen,
    description: "Being picked, wrapped and packed.",
  },
  shipped: {
    label: "Shipped",
    tone: "accent",
    icon: Truck,
    description: "With the courier.",
  },
  delivered: {
    label: "Delivered",
    tone: "success",
    icon: CircleCheck,
    description: "Received by the customer.",
  },
  refunded: {
    label: "Refunded",
    tone: "neutral",
    icon: Undo2,
    description: "Money returned to the customer.",
  },
  cancelled: {
    label: "Cancelled",
    tone: "destructive",
    icon: CircleX,
    description: "Stopped before shipping.",
  },
};

/** An order's status with an icon, so it never relies on color alone. */
export function OrderStatusBadge({
  status,
  className,
}: {
  status: OrderStatus;
  className?: string;
}) {
  const meta = orderStatusMeta[status];
  const Icon = meta.icon;
  return (
    <Badge tone={meta.tone} appearance="soft" className={cn("gap-1", className)}>
      <Icon aria-hidden="true" className="size-3" />
      {meta.label}
    </Badge>
  );
}

export const segmentMeta: Record<CustomerSegment, { tone: Tone; description: string }> = {
  VIP: { tone: "primary", description: "Spent over ETB 120,000" },
  Loyal: { tone: "success", description: "Four or more orders" },
  New: { tone: "info", description: "Fewer than four orders" },
  "At risk": { tone: "warning", description: "No order in 75 days" },
};

export function SegmentBadge({ segment }: { segment: CustomerSegment }) {
  return (
    <Badge tone={segmentMeta[segment].tone} appearance="soft">
      {segment}
    </Badge>
  );
}

export type StockLevel = "out" | "low" | "healthy";

export function stockLevel(product: Pick<Product, "stock" | "reorderPoint">): StockLevel {
  if (product.stock === 0) return "out";
  return product.stock <= product.reorderPoint ? "low" : "healthy";
}

/** Stock with a level a screen reader hears too: "3 left, low stock". */
export function StockBadge({ product }: { product: Pick<Product, "stock" | "reorderPoint"> }) {
  const level = stockLevel(product);
  if (level === "out") {
    return (
      <Badge tone="destructive" appearance="soft" className="gap-1">
        <CircleX aria-hidden="true" className="size-3" />
        Out of stock
      </Badge>
    );
  }
  if (level === "low") {
    return (
      <Badge tone="warning" appearance="soft" className="gap-1">
        <CircleDashed aria-hidden="true" className="size-3" />
        {product.stock} left, low stock
      </Badge>
    );
  }
  return (
    <Badge tone="success" appearance="soft" className="gap-1">
      <CircleCheck aria-hidden="true" className="size-3" />
      {product.stock} in stock
    </Badge>
  );
}

const productStatusTone: Record<Product["status"], Tone> = {
  active: "success",
  draft: "neutral",
  archived: "warning",
};

export function ProductStatusBadge({ status }: { status: Product["status"] }) {
  return (
    <Badge tone={productStatusTone[status]} appearance="outline" className="capitalize">
      {status}
    </Badge>
  );
}
