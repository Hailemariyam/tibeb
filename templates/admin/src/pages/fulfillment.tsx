import { DashboardLink, DashboardPage } from "@tibeb-ui/dashboard";
import { KanbanBoard, type KanbanColumn } from "@tibeb-ui/data-display";
import { Alert, AlertActions, AlertDescription, AlertTitle } from "@tibeb-ui/feedback";
import { Badge, Button, Skeleton } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import {
  Clock3,
  Crown,
  Hourglass,
  PackageCheck,
  PackageOpen,
  RotateCcw,
  Timer,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import type { Order, OrderStatus } from "../data/types.js";
import { count, money, timeAgo } from "../lib/format.js";
import { useAdminStore } from "../state/store.js";
import { orderTimes, toneChip, useOrderActions } from "./orders-shared.js";

const HOUR = 3_600_000;
/** Cards shown per column; the rest are a link away. */
const SHOWN = 12;

type Stage = "paid" | "processing" | "shipped" | "delivered";

const stages: ReadonlyArray<{
  status: Stage;
  title: string;
  icon: LucideIcon;
  tone: "info" | "primary" | "accent" | "success";
  limit?: number;
}> = [
  { status: "paid", title: "To pick", icon: Clock3, tone: "info" },
  { status: "processing", title: "Packing", icon: PackageOpen, tone: "primary", limit: 10 },
  { status: "shipped", title: "Shipped", icon: Truck, tone: "accent" },
  { status: "delivered", title: "Delivered", icon: PackageCheck, tone: "success" },
];

const columns: KanbanColumn[] = stages.map((stage) => ({
  id: stage.status,
  title: stage.title,
  ...(stage.limit ? { limit: stage.limit } : {}),
}));

interface Card {
  id: string;
  columnId: Stage;
  order: Order;
}

type Board =
  | { state: "loading" }
  | { state: "error"; message: string }
  | { state: "ready"; cards: Card[]; totals: Record<Stage, number>; shipHours: number | null };

/** "1 day 4 h" or "9 h". */
function duration(hours: number): string {
  const days = Math.floor(hours / 24);
  const rest = Math.round(hours % 24);
  if (days === 0) return `${String(rest)} h`;
  return `${String(days)} ${days === 1 ? "day" : "days"}${rest > 0 ? ` ${String(rest)} h` : ""}`;
}

function OrderCard({ order, column, vip }: { order: Order; column: Stage; vip: boolean }) {
  const { now } = useAdminStore();
  const waitingDays = (now.getTime() - new Date(order.placedAt).getTime()) / (24 * HOUR);
  const late = (column === "paid" || column === "processing") && waitingDays >= 2;
  return (
    <div className="grid gap-2 text-sm">
      <div className="flex items-center justify-between gap-2">
        <DashboardLink
          href={`/orders/${order.id}`}
          className="rounded-sm font-medium tabular-nums underline-offset-4 outline-none hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {order.id}
        </DashboardLink>
        <span className="font-medium tabular-nums">{money(order.total)}</span>
      </div>
      <p className="truncate">{order.customerName}</p>
      <p className="truncate text-xs text-muted-foreground">
        {count(order.items)} {order.items === 1 ? "item" : "items"} · {order.channel}
      </p>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="me-auto text-xs text-muted-foreground">
          {timeAgo(order.placedAt, now)}
        </span>
        {vip ? (
          <Badge size="sm" tone="primary" appearance="soft" className="gap-1">
            <Crown aria-hidden="true" className="size-3" />
            VIP
          </Badge>
        ) : null}
        {late ? (
          <Badge size="sm" tone="warning" appearance="soft" className="gap-1">
            <Hourglass aria-hidden="true" className="size-3" />
            Waiting {Math.floor(waitingDays)} days
          </Badge>
        ) : null}
      </div>
    </div>
  );
}

function SummaryTile({
  label,
  value,
  detail,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
  tone: keyof typeof toneChip;
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl border bg-surface p-4 shadow-xs">
      <span
        aria-hidden="true"
        className={cn("grid size-9 shrink-0 place-items-center rounded-lg", toneChip[tone])}
      >
        <Icon className="size-4" />
      </span>
      <div className="grid min-w-0 gap-0.5">
        <p className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">
          {label}
        </p>
        <p className="font-heading text-2xl font-semibold tracking-tight tabular-nums">{value}</p>
        <p className="truncate text-xs text-muted-foreground">{detail}</p>
      </div>
    </div>
  );
}

/**
 * Fulfillment: paid orders move across a board from picking to packing, shipping and delivery.
 * Drag a card, or use its menu from the keyboard; each move updates the order.
 */
export function FulfillmentPage() {
  const { orders, customers, now } = useAdminStore();
  const { setStatus } = useOrderActions();
  const [attempt, setAttempt] = useState(0);
  const [board, setBoard] = useState<Board>({ state: "loading" });

  useEffect(() => {
    let current = true;
    const since = new Date(now.getTime() - 10 * 24 * HOUR).toISOString().slice(0, 10);
    Promise.all([
      orders.listAll({
        search: "",
        sorting: [{ id: "placedAt", desc: false }],
        filters: { status: ["paid", "processing", "shipped"] },
      }),
      orders.listAll({
        search: "",
        sorting: [{ id: "placedAt", desc: true }],
        filters: { status: ["delivered"], from: since },
      }),
    ]).then(
      ([active, delivered]) => {
        if (!current) return;
        const all = [...active, ...delivered];
        const totals = { paid: 0, processing: 0, shipped: 0, delivered: 0 };
        const cards: Card[] = [];
        for (const order of all) {
          const stage = order.status as Stage;
          totals[stage] += 1;
          if (totals[stage] <= SHOWN) cards.push({ id: order.id, columnId: stage, order });
        }
        const shipped = all
          .map((order) => orderTimes(order))
          .filter((times) => times.shipped !== null);
        const shipHours =
          shipped.length > 0
            ? shipped.reduce(
                (sum, times) => sum + (times.shipped!.getTime() - times.placed.getTime()) / HOUR,
                0,
              ) / shipped.length
            : null;
        setBoard({ state: "ready", cards, totals, shipHours });
      },
      (reason: unknown) => {
        if (!current) return;
        setBoard({
          state: "error",
          message:
            reason instanceof Error && reason.message
              ? reason.message
              : "The board couldn't be loaded.",
        });
      },
    );
    return () => {
      current = false;
    };
  }, [orders, now, attempt]);

  const vips = new Set(
    customers.filter((customer) => customer.segment === "VIP").map((customer) => customer.id),
  );

  async function move(next: Card[], from: Stage, to: Stage, itemId: string) {
    if (board.state !== "ready") return;
    const previous = board;
    const totals = { ...board.totals };
    if (from !== to) {
      totals[from] -= 1;
      totals[to] += 1;
    }
    const moved = next.map((card) =>
      card.id === itemId ? { ...card, order: { ...card.order, status: to as OrderStatus } } : card,
    );
    setBoard({ ...board, cards: moved, totals });
    if (from === to) return;
    const done = await setStatus([itemId], to);
    if (!done) setBoard(previous);
  }

  const oldest =
    board.state === "ready"
      ? board.cards.find((card) => card.columnId === "paid")?.order.placedAt
      : undefined;

  return (
    <DashboardPage
      title="Fulfillment"
      description="Pick, pack and ship paid orders, oldest first. Drag a card, or use its menu."
    >
      {board.state === "error" ? (
        <Alert tone="destructive">
          <AlertTitle>The board couldn't be loaded</AlertTitle>
          <AlertDescription>{board.message}</AlertDescription>
          <AlertActions>
            <Button
              size="sm"
              variant="outline"
              startIcon={<RotateCcw />}
              onClick={() => {
                setBoard({ state: "loading" });
                setAttempt((value) => value + 1);
              }}
            >
              Try again
            </Button>
          </AlertActions>
        </Alert>
      ) : board.state === "loading" ? (
        <div aria-busy="true" className="grid gap-4">
          <p role="status" className="sr-only">
            Loading the fulfillment board…
          </p>
          <div className="grid gap-3 @lg/page:grid-cols-2 @4xl/page:grid-cols-4">
            {stages.map((stage) => (
              <Skeleton key={stage.status} className="h-24 rounded-xl" />
            ))}
          </div>
          <div className="grid gap-3 @lg/page:grid-cols-2 @4xl/page:grid-cols-4">
            {stages.map((stage) => (
              <Skeleton key={stage.status} className="h-96 rounded-xl" />
            ))}
          </div>
        </div>
      ) : (
        <>
          <section
            aria-label="Fulfillment summary"
            className="grid gap-3 @lg/page:grid-cols-2 @4xl/page:grid-cols-4"
          >
            <SummaryTile
              label="To pick"
              value={count(board.totals.paid)}
              detail={oldest ? `Oldest placed ${timeAgo(oldest, now)}` : "Nothing waiting"}
              icon={Clock3}
              tone="info"
            />
            <SummaryTile
              label="Packing"
              value={count(board.totals.processing)}
              detail="Limit of 10 at a time"
              icon={PackageOpen}
              tone="primary"
            />
            <SummaryTile
              label="In transit"
              value={count(board.totals.shipped)}
              detail="With couriers or ready to collect"
              icon={Truck}
              tone="accent"
            />
            <SummaryTile
              label="Time to ship"
              value={board.shipHours === null ? "–" : duration(board.shipHours)}
              detail="Average from order to courier"
              icon={Timer}
              tone="success"
            />
          </section>

          <KanbanBoard
            label="Fulfillment"
            columns={columns}
            items={board.cards}
            getItemLabel={(card) => card.order.id}
            renderItem={(card) => (
              <OrderCard
                order={card.order}
                column={card.columnId}
                vip={vips.has(card.order.customerId)}
              />
            )}
            renderColumnFooter={(column) => {
              const stage = column.id as Stage;
              const shown = board.cards.filter((card) => card.columnId === stage).length;
              const more = board.totals[stage] - shown;
              return more > 0 ? (
                <DashboardLink
                  href={`/orders?status=${stage}`}
                  className="block rounded-md px-2 py-1.5 text-center text-xs font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
                >
                  {count(more)} more {column.title.toLowerCase()}
                </DashboardLink>
              ) : null;
            }}
            onItemsChange={(next, change) =>
              void move(next, change.from as Stage, change.to as Stage, change.itemId)
            }
            locale="en-US"
          />
        </>
      )}
    </DashboardPage>
  );
}
