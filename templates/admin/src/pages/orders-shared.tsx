import type { Tone } from "@tibeb-ui/core";
import { toast } from "@tibeb-ui/feedback";
import { useConfirm } from "@tibeb-ui/overlays";
import { useCallback } from "react";
import type { Order, OrderStatus } from "../data/types.js";
import { orderStatusMeta } from "../components/status.js";
import { count } from "../lib/format.js";
import { useAdminStore } from "../state/store.js";

const HOUR = 3_600_000;

/** Theme-token classes for a tone, for icon chips and markers. */
export const toneChip: Record<Tone, string> = {
  neutral: "bg-muted text-foreground",
  primary: "bg-primary-soft text-primary-emphasis",
  secondary: "bg-secondary-soft text-secondary-emphasis",
  accent: "bg-accent-soft text-accent-emphasis",
  success: "bg-success-soft text-success-emphasis",
  warning: "bg-warning-soft text-warning-emphasis",
  destructive: "bg-destructive-soft text-destructive-emphasis",
  info: "bg-info-soft text-info-emphasis",
};

/** A stable number from an order id, so derived details never change between visits. */
function seed(id: string): number {
  let hash = 7;
  for (const char of id) hash = (hash * 33 + char.charCodeAt(0)) >>> 0;
  return hash;
}

export interface OrderTimes {
  placed: Date;
  paid: Date | null;
  packed: Date | null;
  shipped: Date | null;
  delivered: Date | null;
}

const reached: Record<OrderStatus, number> = {
  pending: 0,
  paid: 1,
  processing: 1,
  shipped: 3,
  delivered: 4,
  refunded: 1,
  cancelled: 0,
};

/**
 * When each fulfillment stage happened, derived from the order so the sample data tells a
 * consistent story everywhere: the detail page, the board and the average time to ship. A real
 * API would return these timestamps.
 */
export function orderTimes(order: Order): OrderTimes {
  const placed = new Date(order.placedAt);
  const s = seed(order.id);
  const local = order.channel.endsWith("boutique");
  const paidAt = new Date(placed.getTime() + (order.payment === "Bank transfer" ? 5 : 0.2) * HOUR);
  const packedAt = new Date(paidAt.getTime() + (6 + (s % 18)) * HOUR);
  const shippedAt = new Date(packedAt.getTime() + (2 + (s % 7)) * HOUR);
  const deliveredAt = new Date(
    shippedAt.getTime() + (local ? 4 : order.shipping > 1_000 ? 120 : 26 + (s % 30)) * HOUR,
  );
  const stage = reached[order.status];
  return {
    placed,
    paid: stage >= 1 ? paidAt : null,
    packed: stage >= 3 ? packedAt : null,
    shipped: stage >= 3 ? shippedAt : null,
    delivered: stage >= 4 ? deliveredAt : null,
  };
}

/** The action that moves an order on, if there is one. */
export const nextStep: Partial<Record<OrderStatus, { label: string; status: OrderStatus }>> = {
  pending: { label: "Confirm payment", status: "paid" },
  paid: { label: "Start packing", status: "processing" },
  processing: { label: "Mark as shipped", status: "shipped" },
  shipped: { label: "Mark as delivered", status: "delivered" },
};

const doneVerb: Record<OrderStatus, string> = {
  pending: "moved back to awaiting payment",
  paid: "confirmed payment on",
  processing: "started packing",
  shipped: "shipped",
  delivered: "marked as delivered",
  refunded: "refunded",
  cancelled: "cancelled",
};

const activityTone: Record<
  OrderStatus,
  "neutral" | "success" | "warning" | "info" | "destructive"
> = {
  pending: "warning",
  paid: "info",
  processing: "info",
  shipped: "success",
  delivered: "success",
  refunded: "warning",
  cancelled: "destructive",
};

const describe = (ids: readonly string[]) =>
  ids.length === 1 ? ids[0]! : `${count(ids.length)} orders`;

/**
 * Order changes with confirmation where they cannot be undone, a toast, an activity entry and a
 * refresh of the counts. Each returns whether the change was made.
 */
export function useOrderActions() {
  const store = useAdminStore();
  const confirm = useConfirm();
  const { orders, ordersChanged, log } = store;

  const fail = useCallback((error: unknown) => {
    toast.error("That didn't work", {
      description:
        error instanceof Error && error.message ? error.message : "Try again in a moment.",
    });
  }, []);

  const setStatus = useCallback(
    async (ids: readonly string[], status: OrderStatus): Promise<boolean> => {
      if (ids.length === 0) return false;
      if (status === "cancelled") {
        const confirmed = await confirm({
          title: ids.length === 1 ? `Cancel ${ids[0]!}?` : `Cancel ${count(ids.length)} orders?`,
          description:
            "The customer is told by email and any payment is released. You can't undo this.",
          confirmLabel: ids.length === 1 ? "Cancel order" : "Cancel orders",
          cancelLabel: "Keep",
          tone: "destructive",
        });
        if (!confirmed) return false;
      }
      try {
        await orders.setStatus(ids, status);
      } catch (error) {
        fail(error);
        return false;
      }
      ordersChanged();
      const label = orderStatusMeta[status].label;
      toast.success(
        ids.length === 1
          ? `${ids[0]!} is now ${label.toLowerCase()}`
          : `${count(ids.length)} orders are now ${label.toLowerCase()}`,
      );
      log({
        action: doneVerb[status],
        target: describe(ids),
        href: ids.length === 1 ? `/orders/${ids[0]!}` : "/orders",
        tone: activityTone[status],
      });
      return true;
    },
    [confirm, fail, log, orders, ordersChanged],
  );

  const remove = useCallback(
    async (ids: readonly string[]): Promise<boolean> => {
      if (ids.length === 0) return false;
      const confirmed = await confirm({
        title: ids.length === 1 ? `Delete ${ids[0]!}?` : `Delete ${count(ids.length)} orders?`,
        description:
          "Deleted orders leave every report and can't be restored. Cancel them instead to keep the record.",
        confirmLabel: ids.length === 1 ? "Delete order" : "Delete orders",
        tone: "destructive",
      });
      if (!confirmed) return false;
      try {
        await orders.remove(ids);
      } catch (error) {
        fail(error);
        return false;
      }
      ordersChanged();
      toast.success(
        ids.length === 1 ? `${ids[0]!} deleted` : `${count(ids.length)} orders deleted`,
      );
      log({ action: "deleted", target: describe(ids), href: "/orders", tone: "destructive" });
      return true;
    },
    [confirm, fail, log, orders, ordersChanged],
  );

  return { setStatus, remove, fail };
}
