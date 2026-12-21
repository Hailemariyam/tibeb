import { DashboardLink, DashboardPage } from "@tibeb-ui/dashboard";
import { Timeline, TimelineItem, type TimelineTone } from "@tibeb-ui/data-display";
import { Alert, AlertDescription, AlertTitle, toast } from "@tibeb-ui/feedback";
import { Stepper } from "@tibeb-ui/navigation";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
  Switch,
  Textarea,
} from "@tibeb-ui/ui";
import {
  ArrowRight,
  Ban,
  ChevronDown,
  CreditCard,
  Mail,
  MapPin,
  NotebookPen,
  PackageCheck,
  PackageOpen,
  Phone,
  Printer,
  ReceiptText,
  ShoppingBag,
  Truck,
  Undo2,
} from "lucide-react";
import { useEffect, useId, useState, type FormEvent, type ReactNode } from "react";
import { PersonAvatar } from "../components/people.js";
import { OrderStatusBadge, SegmentBadge } from "../components/status.js";
import { ProductSwatch } from "../components/swatch.js";
import type { Order } from "../data/types.js";
import { count, date, dateTime, money } from "../lib/format.js";
import { useSearchParam } from "../router.js";
import { useAdminStore } from "../state/store.js";
import { nextStep, orderTimes, useOrderActions } from "./orders-shared.js";

type Loaded = { state: "loading" } | { state: "missing" } | { state: "ready"; order: Order };

const refundReasons = [
  "The customer changed their mind",
  "Damaged in transit",
  "Wrong item or size sent",
  "Arrived late",
  "Other",
] as const;

/** A titled card section for the detail page's side column. */
function SideCard({
  title,
  icon,
  children,
  action,
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-2 space-y-0">
        <span
          aria-hidden="true"
          className="grid size-7 place-items-center rounded-lg bg-primary-soft text-primary-emphasis [&_svg]:size-3.5"
        >
          {icon}
        </span>
        <CardTitle as="h2" className="flex-1 text-sm">
          {title}
        </CardTitle>
        {action}
      </CardHeader>
      <CardContent className="grid gap-3 text-sm">{children}</CardContent>
    </Card>
  );
}

function Detail({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-muted-foreground">{term}</dt>
      <dd className="text-end font-medium">{children}</dd>
    </div>
  );
}

/** "TB-48K2Q9", a payment reference derived from the order so it never changes. */
function paymentReference(order: Order): string {
  const digits = order.id.replace(/\D/g, "");
  const prefix = order.payment === "telebirr" ? "TB" : order.payment === "CBE Birr" ? "CB" : "TX";
  return `${prefix}-${Number(digits).toString(36).toUpperCase().padStart(6, "0")}`;
}

function RefundDialog({
  order,
  open,
  onOpenChange,
  onRefunded,
  returnFocusId,
}: {
  order: Order;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRefunded: (order: Order) => void;
  /** The dialog opens from a menu or a link, not a trigger: focus returns to this element. */
  returnFocusId: string;
}) {
  const { orders, ordersChanged, log } = useAdminStore();
  const [value, setValue] = useState(String(order.total));
  const [reason, setReason] = useState<string>(refundReasons[0]);
  const [notify, setNotify] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const formId = useId();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const refund = Number(value);
    if (!Number.isFinite(refund) || refund <= 0) {
      setError("Enter an amount above zero.");
      return;
    }
    if (refund > order.total) {
      setError(`The refund can't be more than the order total, ${money(order.total)}.`);
      return;
    }
    setError(null);
    setSaving(true);
    try {
      const full = refund === order.total;
      const note = `Refunded ${money(refund)}: ${reason}.${order.note ? ` ${order.note}` : ""}`;
      const next = await orders.update(order.id, { status: "refunded", note });
      ordersChanged();
      log({
        action: full ? "refunded" : `refunded ${money(refund)} on`,
        target: order.id,
        href: `/orders/${order.id}`,
        tone: "warning",
      });
      toast.success(`${money(refund)} refunded on ${order.id}`, {
        description: notify
          ? `${order.customerName} will get an email with the details.`
          : "The customer was not notified.",
      });
      onRefunded(next);
      onOpenChange(false);
    } catch (reasonError) {
      setError(
        reasonError instanceof Error && reasonError.message
          ? reasonError.message
          : "The refund didn't go through. Try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !saving && onOpenChange(next)}>
      <DialogContent
        size="md"
        onCloseAutoFocus={(event) => {
          const target = document.getElementById(returnFocusId);
          if (!target) return;
          event.preventDefault();
          target.focus();
        }}
      >
        <DialogHeader>
          <DialogTitle>Refund {order.id}</DialogTitle>
          <DialogDescription>
            Money returns to the customer's {order.payment} account within 3 business days.
          </DialogDescription>
        </DialogHeader>
        <form
          id={formId}
          onSubmit={(event) => void submit(event)}
          className="grid gap-4"
          noValidate
        >
          <Field error={error ?? undefined} required>
            <FieldLabel>Amount (ETB)</FieldLabel>
            <Input
              type="number"
              inputMode="decimal"
              min={1}
              max={order.total}
              value={value}
              onChange={(event) => setValue(event.target.value)}
            />
            <FieldDescription>Up to {money(order.total)}, the order total.</FieldDescription>
            <FieldError />
          </Field>
          <Field>
            <FieldLabel>Reason</FieldLabel>
            <Select value={reason} onValueChange={setReason}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {refundReasons.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field orientation="horizontal">
            <Switch checked={notify} onCheckedChange={setNotify} />
            <FieldLabel>Email the customer a receipt</FieldLabel>
          </Field>
        </form>
        <DialogFooter>
          <Button variant="outline" disabled={saving} onClick={() => onOpenChange(false)}>
            Keep the order
          </Button>
          <Button
            type="submit"
            form={formId}
            variant="destructive"
            disabled={saving}
            aria-busy={saving || undefined}
            startIcon={<Undo2 />}
          >
            {saving ? "Refunding…" : "Refund"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function NoteCard({ order, onSaved }: { order: Order; onSaved: (order: Order) => void }) {
  const { orders, ordersChanged } = useAdminStore();
  const [note, setNote] = useState(order.note ?? "");
  const [saving, setSaving] = useState(false);
  const id = useId();
  const changed = note.trim() !== (order.note ?? "");

  async function save() {
    setSaving(true);
    try {
      const next = await orders.update(order.id, { note: note.trim() });
      ordersChanged();
      onSaved(next);
      toast.success("Note saved");
    } catch (error) {
      toast.error("The note wasn't saved", {
        description: error instanceof Error ? error.message : "Try again in a moment.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <SideCard title="Note" icon={<NotebookPen />}>
      <label htmlFor={id} className="sr-only">
        Note for the team
      </label>
      <Textarea
        id={id}
        rows={3}
        value={note}
        placeholder="Gift wrap, delivery window, engraving…"
        onChange={(event) => setNote(event.target.value)}
      />
      <Button
        size="sm"
        variant="outline"
        className="justify-self-end"
        disabled={!changed || saving}
        onClick={() => void save()}
      >
        {saving ? "Saving…" : "Save note"}
      </Button>
    </SideCard>
  );
}

function LoadingState({ id }: { id: string }) {
  return (
    <DashboardPage title={`Order ${id}`} breadcrumbs={[{ label: id }]}>
      <div aria-busy="true" className="grid gap-4 @4xl/page:grid-cols-3">
        <p className="sr-only" role="status">
          Loading order {id}…
        </p>
        <div className="grid gap-4 @4xl/page:col-span-2">
          <Skeleton className="h-28 rounded-xl" />
          <Skeleton className="h-72 rounded-xl" />
        </div>
        <div className="grid content-start gap-4">
          <Skeleton className="h-44 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
        </div>
      </div>
    </DashboardPage>
  );
}

function MissingState({ id }: { id: string }) {
  return (
    <DashboardPage title="Order not found" breadcrumbs={[{ label: id }]}>
      <div className="grid justify-items-center gap-4 rounded-2xl border border-dashed px-6 py-16 text-center">
        <span className="grid size-14 place-items-center rounded-full bg-muted text-muted-foreground">
          <ShoppingBag aria-hidden="true" className="size-6" />
        </span>
        <div className="grid max-w-md gap-1">
          <p className="font-heading text-xl font-semibold">There is no order {id}</p>
          <p className="text-sm text-muted-foreground">
            It may have been deleted, or the number has a typo.
          </p>
        </div>
        <DashboardLink
          href="/orders"
          className="inline-flex h-control-md items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground outline-none hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Back to orders
        </DashboardLink>
      </div>
    </DashboardPage>
  );
}

/**
 * One order: where it is in fulfillment, what was bought, who bought it, how it is paid and
 * delivered, its history, and the actions that move it on, refund it or cancel it.
 */
export function OrderDetailPage({ id }: { id: string }) {
  const { orders, ordersVersion } = useAdminStore();
  const [loaded, setLoaded] = useState<Loaded>({ state: "loading" });

  useEffect(() => {
    let current = true;
    orders.get(id).then(
      (order) => {
        if (current) setLoaded(order ? { state: "ready", order } : { state: "missing" });
      },
      () => {
        if (current) setLoaded({ state: "missing" });
      },
    );
    return () => {
      current = false;
    };
  }, [orders, id, ordersVersion]);

  if (loaded.state === "loading") return <LoadingState id={id} />;
  if (loaded.state === "missing") return <MissingState id={id} />;
  return (
    <OrderDetail order={loaded.order} onChange={(order) => setLoaded({ state: "ready", order })} />
  );
}

const stepStatusIndex: Record<Order["status"], number> = {
  pending: 1,
  paid: 2,
  processing: 2,
  shipped: 4,
  delivered: 5,
  refunded: 2,
  cancelled: 1,
};

function OrderDetail({ order, onChange }: { order: Order; onChange: (order: Order) => void }) {
  const { products, customers, now } = useAdminStore();
  const { setStatus } = useOrderActions();
  const [refundParam, setRefundParam] = useSearchParam("refund");
  const moreId = useId();
  const refundOpen = refundParam !== null;
  const customer = customers.find((entry) => entry.id === order.customerId);
  const times = orderTimes(order);
  const next = nextStep[order.status];
  const closed = order.status === "refunded" || order.status === "cancelled";
  const local = order.channel.endsWith("boutique");
  const canRefund = ["paid", "processing", "shipped", "delivered"].includes(order.status);
  const canCancel = ["pending", "paid", "processing"].includes(order.status);

  const move = async (status: Order["status"]) => {
    if (await setStatus([order.id], status)) onChange({ ...order, status });
  };

  const stamp = (value: Date | null) => (value ? dateTime(value) : undefined);
  const steps = [
    { title: "Placed", description: stamp(times.placed) },
    { title: "Paid", description: stamp(times.paid) ?? "Waiting for payment" },
    {
      title: "Packed",
      description: stamp(times.packed) ?? (order.status === "processing" ? "Packing now" : "Next"),
    },
    { title: local ? "Ready" : "Shipped", description: stamp(times.shipped) },
    { title: local ? "Collected" : "Delivered", description: stamp(times.delivered) },
  ].map((step) => (step.description ? step : { title: step.title }));

  const events: Array<{
    title: string;
    description?: string;
    time: Date;
    tone: TimelineTone;
    icon: ReactNode;
  }> = [
    {
      title: `Placed through ${order.channel}`,
      description: `${count(order.items)} ${order.items === 1 ? "item" : "items"}, ${money(order.total)}`,
      time: times.placed,
      tone: "neutral",
      icon: <ShoppingBag />,
    },
  ];
  if (times.paid) {
    events.push({
      title: `Payment confirmed by ${order.payment}`,
      description: `Reference ${paymentReference(order)}`,
      time: times.paid,
      tone: "info",
      icon: <CreditCard />,
    });
  }
  if (times.packed) {
    events.push({
      title: "Packed and gift-wrapped",
      description: "Checked by the Bole atelier team",
      time: times.packed,
      tone: "primary",
      icon: <PackageOpen />,
    });
  }
  if (times.shipped) {
    events.push({
      title: local ? "Ready for collection" : "Handed to the courier",
      ...(local
        ? {}
        : { description: `Tracking ${paymentReference(order).replace(/^\w+/, "ET")}` }),
      time: times.shipped,
      tone: "primary",
      icon: <Truck />,
    });
  }
  if (times.delivered) {
    events.push({
      title: local ? "Collected from the boutique" : `Delivered in ${order.city}`,
      time: times.delivered,
      tone: "success",
      icon: <PackageCheck />,
    });
  }
  if (order.status === "refunded") {
    events.push({
      title: "Refunded",
      ...(order.note ? { description: order.note } : {}),
      time: now,
      tone: "warning",
      icon: <Undo2 />,
    });
  }
  if (order.status === "cancelled") {
    events.push({ title: "Cancelled", time: now, tone: "destructive", icon: <Ban /> });
  }
  events.reverse();

  return (
    <DashboardPage
      title={`Order ${order.id}`}
      description={
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <OrderStatusBadge status={order.status} />
          <span>
            Placed {dateTime(order.placedAt)} · {order.channel}
          </span>
        </span>
      }
      breadcrumbs={[{ label: order.id }]}
      actions={
        <>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button id={moreId} variant="outline" size="sm" endIcon={<ChevronDown />}>
                More
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-48">
              <DropdownMenuItem onSelect={() => window.print()}>
                <Printer aria-hidden="true" />
                Print invoice
              </DropdownMenuItem>
              <DropdownMenuItem disabled={!canRefund} onSelect={() => setRefundParam("")}>
                <Undo2 aria-hidden="true" />
                Refund…
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                disabled={!canCancel}
                onSelect={() => void move("cancelled")}
              >
                <Ban aria-hidden="true" />
                Cancel order…
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          {next ? (
            <Button
              size="sm"
              endIcon={<ArrowRight className="rtl:-scale-x-100" />}
              onClick={() => void move(next.status)}
            >
              {next.label}
            </Button>
          ) : null}
        </>
      }
    >
      <div className="grid items-start gap-4 @4xl/page:grid-cols-3">
        <div className="grid gap-4 @4xl/page:col-span-2">
          {closed ? (
            <Alert tone={order.status === "refunded" ? "warning" : "destructive"}>
              <AlertTitle>
                {order.status === "refunded"
                  ? "This order was refunded"
                  : "This order was cancelled"}
              </AlertTitle>
              <AlertDescription>
                {order.note ??
                  "It no longer counts towards revenue, and stock was returned to the shelves."}
              </AlertDescription>
            </Alert>
          ) : (
            <Card className="overflow-hidden bg-linear-to-br from-primary-soft via-surface to-surface">
              <CardHeader>
                <CardTitle as="h2">Fulfillment</CardTitle>
                <CardDescription>
                  {local
                    ? `Collected from the ${order.channel}.`
                    : `Express courier to ${order.city}.`}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Stepper
                  aria-label={`Fulfillment of ${order.id}`}
                  steps={steps}
                  current={stepStatusIndex[order.status]}
                />
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle as="h2">Items</CardTitle>
              <CardDescription>
                {count(order.items)} {order.items === 1 ? "item" : "items"} from{" "}
                {order.lines.length === 1 ? "one product" : `${count(order.lines.length)} products`}
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <ul className="divide-y">
                {order.lines.map((line) => {
                  const product = products.find((entry) => entry.id === line.productId);
                  return (
                    <li key={line.productId} className="flex items-center gap-4 py-3 first:pt-0">
                      {product ? (
                        <ProductSwatch
                          hue={product.hue}
                          collection={product.collection}
                          className="size-14 rounded-lg"
                        />
                      ) : (
                        <span
                          aria-hidden="true"
                          className="grid size-14 place-items-center rounded-lg bg-muted text-muted-foreground"
                        >
                          <ShoppingBag className="size-5" />
                        </span>
                      )}
                      <div className="grid min-w-0 flex-1 gap-0.5">
                        <p className="truncate font-medium">{line.name}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {product ? `${product.collection} · ${product.sku}` : "Imported line"}
                        </p>
                      </div>
                      <p className="text-sm text-muted-foreground tabular-nums">
                        {count(line.quantity)} × {money(line.unitPrice)}
                      </p>
                      <p className="w-28 text-end font-medium tabular-nums">
                        {money(line.quantity * line.unitPrice)}
                      </p>
                    </li>
                  );
                })}
              </ul>
              <dl className="ms-auto grid w-full max-w-xs gap-2 border-t pt-4 text-sm">
                <Detail term="Subtotal">{money(order.subtotal)}</Detail>
                <Detail term={local ? "Collection" : "Shipping"}>
                  {order.shipping === 0 ? "Free" : money(order.shipping)}
                </Detail>
                <div className="flex items-baseline justify-between gap-4 border-t pt-2">
                  <dt className="font-medium">Total</dt>
                  <dd className="font-heading text-2xl font-semibold tracking-tight tabular-nums">
                    {money(order.total)}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle as="h2">History</CardTitle>
              <CardDescription>Newest first, in Addis Ababa time.</CardDescription>
            </CardHeader>
            <CardContent>
              <Timeline aria-label={`History of ${order.id}`}>
                {events.map((event) => (
                  <TimelineItem
                    key={event.title}
                    title={event.title}
                    {...(event.description ? { description: event.description } : {})}
                    time={event.time}
                    timeFormat={{
                      month: "short",
                      day: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                      timeZone: "Africa/Addis_Ababa",
                    }}
                    locale="en-US"
                    tone={event.tone}
                    icon={event.icon}
                  />
                ))}
              </Timeline>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4">
          <SideCard title="Customer" icon={<Mail />}>
            <div className="flex items-center gap-3">
              <PersonAvatar name={order.customerName} size="md" />
              <div className="grid min-w-0 flex-1">
                <p className="truncate font-medium">{order.customerName}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {customer ? `Customer since ${date(customer.joinedAt)}` : "Guest checkout"}
                </p>
              </div>
              {customer ? <SegmentBadge segment={customer.segment} /> : null}
            </div>
            <ul className="grid gap-1.5">
              <li>
                <a
                  href={`mailto:${order.customerEmail}`}
                  className="inline-flex items-center gap-2 rounded-sm text-primary underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
                >
                  <Mail aria-hidden="true" className="size-3.5" />
                  {order.customerEmail}
                </a>
              </li>
              {customer ? (
                <li>
                  <a
                    href={`tel:${customer.phone.replace(/\s/g, "")}`}
                    className="inline-flex items-center gap-2 rounded-sm underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
                  >
                    <Phone aria-hidden="true" className="size-3.5 text-muted-foreground" />
                    {customer.phone}
                  </a>
                </li>
              ) : null}
            </ul>
            {customer ? (
              <dl className="grid grid-cols-2 gap-2 rounded-lg bg-muted/60 p-3">
                <div>
                  <dt className="text-xs text-muted-foreground">Orders</dt>
                  <dd className="font-heading text-lg font-semibold tabular-nums">
                    {count(customer.orders)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Lifetime value</dt>
                  <dd className="font-heading text-lg font-semibold tabular-nums">
                    {money(customer.lifetimeValue)}
                  </dd>
                </div>
              </dl>
            ) : null}
            <DashboardLink
              href="/customers"
              className="w-fit rounded-sm text-sm font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
            >
              All customers
            </DashboardLink>
          </SideCard>

          <SideCard title="Delivery" icon={<MapPin />}>
            <dl className="grid gap-2">
              <Detail term="Method">
                {local
                  ? "Boutique collection"
                  : order.shipping > 1_000
                    ? "International courier"
                    : "Express courier"}
              </Detail>
              <Detail term="Destination">
                {local ? order.channel : `${order.city}${customer ? `, ${customer.country}` : ""}`}
              </Detail>
              <Detail term="Estimated">
                {times.delivered
                  ? `Arrived ${date(times.delivered)}`
                  : local
                    ? "Same day"
                    : order.shipping > 1_000
                      ? "5 to 7 days"
                      : "1 to 2 days"}
              </Detail>
            </dl>
          </SideCard>

          <SideCard title="Payment" icon={<ReceiptText />}>
            <dl className="grid gap-2">
              <Detail term="Method">{order.payment}</Detail>
              <Detail term="Status">
                <Badge
                  appearance="soft"
                  tone={
                    order.status === "pending"
                      ? "warning"
                      : order.status === "refunded"
                        ? "neutral"
                        : order.status === "cancelled"
                          ? "destructive"
                          : "success"
                  }
                >
                  {order.status === "pending"
                    ? "Awaiting payment"
                    : order.status === "refunded"
                      ? "Refunded"
                      : order.status === "cancelled"
                        ? "Voided"
                        : "Captured"}
                </Badge>
              </Detail>
              <Detail term="Reference">
                <span className="font-mono text-xs">{paymentReference(order)}</span>
              </Detail>
              <Detail term="Amount">{money(order.total)}</Detail>
            </dl>
          </SideCard>

          <NoteCard key={order.note ?? ""} order={order} onSaved={onChange} />
        </div>
      </div>

      {canRefund || refundOpen ? (
        <RefundDialog
          order={order}
          open={refundOpen && canRefund}
          onOpenChange={(open) => setRefundParam(open ? "" : null)}
          onRefunded={onChange}
          returnFocusId={moreId}
        />
      ) : null}
    </DashboardPage>
  );
}
