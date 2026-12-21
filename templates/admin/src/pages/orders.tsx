import type { Tone } from "@tibeb-ui/core";
import { DashboardLink, DashboardPage, useDashboard } from "@tibeb-ui/dashboard";
import { toast } from "@tibeb-ui/feedback";
import { DateRangePicker, type DateRangePreset, type DateRangeValue } from "@tibeb-ui/forms";
import {
  createColumnHelper,
  CsvImportDialog,
  DataTable,
  type ColumnDef,
  type CsvImportField,
  type DataTableQuery,
} from "@tibeb-ui/tables";
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Field,
  FieldLabel,
  IconButton,
} from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import {
  Ban,
  CloudOff,
  Ellipsis,
  Layers,
  PackageCheck,
  PackageOpen,
  Trash2,
  Truck,
  Upload,
  X,
} from "lucide-react";
import { createContext, use, useEffect, useId, useRef, useState } from "react";
import type { ListQuery, OrderFilters, OrdersSummary } from "../api/orders.js";
import { PersonCell } from "../components/people.js";
import { OrderStatusBadge, orderStatusMeta } from "../components/status.js";
import {
  orderStatuses,
  paymentMethods,
  salesChannels,
  type Order,
  type OrderStatus,
  type PaymentMethod,
  type SalesChannel,
} from "../data/types.js";
import { count, date, money, timeAgo } from "../lib/format.js";
import { useSearchParam } from "../router.js";
import { useAdminStore } from "../state/store.js";
import { nextStep, toneChip, useOrderActions } from "./orders-shared.js";

/** "2026-12-14" for a date picked in the browser's time zone. */
function localDay(value: Date): string {
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  return `${String(value.getFullYear())}-${month}-${day}`;
}

const isStatus = (value: string | null): value is OrderStatus =>
  value !== null && (orderStatuses as readonly string[]).includes(value);

/** Turns the table's query and the page's filters into the API's list request. */
function toListQuery(
  query: DataTableQuery,
  status: OrderStatus | null,
  range: DateRangeValue | null,
): ListQuery<OrderFilters> {
  const chosen = (id: string) => {
    const value = query.columnFilters.find((filter) => filter.id === id)?.value;
    return Array.isArray(value) && value.length > 0 ? (value as string[]) : null;
  };
  const channel = chosen("channel") as SalesChannel[] | null;
  const payment = chosen("payment") as PaymentMethod[] | null;
  return {
    pageIndex: query.pageIndex,
    pageSize: query.pageSize,
    sorting: query.sorting,
    search: query.globalFilter,
    filters: {
      ...(status ? { status: [status] } : {}),
      ...(channel ? { channel } : {}),
      ...(payment ? { payment } : {}),
      ...(range ? { from: localDay(range.from), to: localDay(range.to) } : {}),
    },
  };
}

/** Lets row actions refresh the page they sit in. */
const OrdersTableContext = createContext<{ reload: () => void } | null>(null);

function useReload() {
  return use(OrdersTableContext)?.reload ?? (() => undefined);
}

function OrderIdCell({ order }: { order: Order }) {
  const { now } = useAdminStore();
  return (
    <div className="grid whitespace-nowrap">
      <DashboardLink
        href={`/orders/${order.id}`}
        className="w-fit rounded-sm font-medium tabular-nums underline-offset-4 outline-none hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {order.id}
      </DashboardLink>
      <span className="text-xs text-muted-foreground">{timeAgo(order.placedAt, now)}</span>
    </div>
  );
}

const refundable: readonly OrderStatus[] = ["paid", "processing", "shipped", "delivered"];
const cancellable: readonly OrderStatus[] = ["pending", "paid", "processing"];

function RowActions({ order }: { order: Order }) {
  const { navigate } = useDashboard();
  const { setStatus } = useOrderActions();
  const reload = useReload();
  const next = nextStep[order.status];
  const change = (status: OrderStatus) => {
    void setStatus([order.id], status).then((done) => {
      if (done) reload();
    });
  };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <IconButton size="sm" label={`Actions for ${order.id}`}>
          <Ellipsis />
        </IconButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-48">
        <DropdownMenuLabel>{order.id}</DropdownMenuLabel>
        <DropdownMenuItem onSelect={() => navigate(`/orders/${order.id}`)}>
          View order
        </DropdownMenuItem>
        {next ? (
          <DropdownMenuItem onSelect={() => change(next.status)}>{next.label}</DropdownMenuItem>
        ) : null}
        <DropdownMenuItem
          disabled={!refundable.includes(order.status)}
          onSelect={() => navigate(`/orders/${order.id}?refund`)}
        >
          Refund…
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          disabled={!cancellable.includes(order.status)}
          onSelect={() => change("cancelled")}
        >
          Cancel order…
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

const column = createColumnHelper<Order>();

// Module-level, so cells keep their state between renders.
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- columns mix value types.
const columns: Array<ColumnDef<Order, any>> = [
  column.accessor("id", {
    header: "Order",
    cell: (info) => <OrderIdCell order={info.row.original} />,
  }),
  column.accessor("customerName", {
    header: "Customer",
    cell: (info) => (
      <PersonCell
        name={info.row.original.customerName}
        detail={info.row.original.customerEmail}
        className="min-w-52"
      />
    ),
  }),
  column.accessor("placedAt", {
    header: "Placed",
    cell: (info) => <span className="whitespace-nowrap">{date(info.getValue())}</span>,
  }),
  column.accessor("channel", { header: "Channel", meta: { className: "whitespace-nowrap" } }),
  column.accessor("payment", { header: "Payment", meta: { className: "whitespace-nowrap" } }),
  column.accessor("items", {
    header: "Items",
    meta: { align: "end", className: "tabular-nums" },
  }),
  column.accessor("status", {
    header: "Status",
    cell: (info) => <OrderStatusBadge status={info.getValue()} />,
    meta: { exportValue: (order: Order) => orderStatusMeta[order.status].label },
  }),
  column.accessor("total", {
    header: "Total",
    cell: (info) => <span className="font-medium">{money(info.getValue())}</span>,
    meta: { align: "end", className: "tabular-nums whitespace-nowrap" },
  }),
  column.display({
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    cell: (info) => <RowActions order={info.row.original} />,
    enableHiding: false,
    meta: { title: "Actions", className: "w-12", align: "end" },
  }),
];

const statusOptions: ReadonlyArray<{
  value: OrderStatus | "all";
  label: string;
  icon: typeof Layers;
  tone: Tone;
}> = [
  { value: "all", label: "All orders", icon: Layers, tone: "neutral" },
  ...orderStatuses.map((status) => ({
    value: status,
    label: orderStatusMeta[status].label,
    icon: orderStatusMeta[status].icon,
    tone: orderStatusMeta[status].tone,
  })),
];

/** The order statuses as a row of cards with counts: a radio group, one status at a time. */
function StatusFilter({
  value,
  onChange,
  summary,
}: {
  value: OrderStatus | null;
  onChange: (value: OrderStatus | null) => void;
  summary: OrdersSummary | null;
}) {
  const name = useId();
  return (
    <div
      role="radiogroup"
      aria-label="Order status"
      className="grid grid-cols-2 gap-2 @xl/page:grid-cols-4 @6xl/page:grid-cols-8"
    >
      {statusOptions.map((option) => {
        const checked = (value ?? "all") === option.value;
        const Icon = option.icon;
        const total =
          option.value === "all" ? summary?.total : summary?.status[option.value as OrderStatus];
        return (
          <label
            key={option.value}
            className={cn(
              "group relative grid cursor-pointer gap-2 rounded-xl border bg-surface p-3 text-start shadow-xs transition",
              "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring",
              checked
                ? "border-primary bg-linear-to-br from-primary-soft via-surface to-surface ring-1 ring-primary"
                : "hover:border-primary/40 hover:shadow-sm",
            )}
          >
            <input
              type="radio"
              name={name}
              checked={checked}
              onChange={() =>
                onChange(option.value === "all" ? null : (option.value as OrderStatus))
              }
              className="sr-only"
            />
            <span className="flex items-center justify-between gap-2">
              <span
                aria-hidden="true"
                className={cn("grid size-7 place-items-center rounded-lg", toneChip[option.tone])}
              >
                <Icon className="size-3.5" />
              </span>
              <span
                aria-hidden="true"
                className="font-heading text-xl font-semibold tracking-tight tabular-nums"
              >
                {total === undefined ? "–" : count(total)}
              </span>
            </span>
            <span
              aria-hidden="true"
              className="truncate text-xs font-medium text-muted-foreground group-has-[:checked]:text-foreground"
            >
              {option.label}
            </span>
            {/* One phrase for screen readers: "Shipped, 40 orders". */}
            <span className="sr-only">
              {option.value === "all" ? "All orders" : option.label}
              {total === undefined
                ? ""
                : `, ${count(total)}${option.value === "all" ? "" : " orders"}`}
            </span>
          </label>
        );
      })}
    </div>
  );
}

const statusByName = new Map<string, OrderStatus>(
  orderStatuses.flatMap((status) => [
    [status, status] as const,
    [orderStatusMeta[status].label.toLowerCase(), status] as const,
  ]),
);
const channelByName = new Map(salesChannels.map((channel) => [channel.toLowerCase(), channel]));
const paymentByName = new Map(paymentMethods.map((method) => [method.toLowerCase(), method]));
const amount = (value: string) => Number(value.replace(/[^\d.]/g, ""));

const importFields: CsvImportField[] = [
  {
    key: "id",
    label: "Order",
    required: true,
    aliases: ["order id", "order number", "number"],
    example: "AA-20001",
    validate: (value) =>
      /^[A-Z]{2}-\d{4,}$/.test(value) ? undefined : "Use an order number such as AA-20001",
  },
  {
    key: "customerName",
    label: "Customer",
    required: true,
    aliases: ["name", "customer name", "client"],
    example: "Hirut Bekele",
  },
  {
    key: "customerEmail",
    label: "Email",
    required: true,
    aliases: ["e-mail", "mail", "customer email"],
    example: "hirut.bekele@example.com",
    validate: (value) => (/^\S+@\S+\.\S+$/.test(value) ? undefined : "Enter a valid email"),
  },
  { key: "city", label: "City", aliases: ["town"], example: "Addis Ababa" },
  {
    key: "total",
    label: "Total",
    required: true,
    aliases: ["amount", "order total", "total (etb)"],
    example: "18500",
    validate: (value) => (amount(value) > 0 ? undefined : "Enter an amount above zero"),
    parse: amount,
  },
  {
    key: "status",
    label: "Status",
    example: "paid",
    validate: (value) =>
      statusByName.has(value.toLowerCase())
        ? undefined
        : "Use pending, paid, processing, shipped, delivered, refunded or cancelled",
    parse: (value) => statusByName.get(value.toLowerCase()),
  },
  {
    key: "channel",
    label: "Channel",
    aliases: ["sales channel", "source"],
    example: "Online store",
    validate: (value) =>
      channelByName.has(value.toLowerCase())
        ? undefined
        : `Use one of: ${salesChannels.join(", ")}`,
    parse: (value) => channelByName.get(value.toLowerCase()),
  },
  {
    key: "payment",
    label: "Payment",
    aliases: ["payment method", "paid with"],
    example: "telebirr",
    validate: (value) =>
      paymentByName.has(value.toLowerCase())
        ? undefined
        : `Use one of: ${paymentMethods.join(", ")}`,
    parse: (value) => paymentByName.get(value.toLowerCase()),
  },
  {
    key: "placedAt",
    label: "Placed",
    aliases: ["date", "order date", "placed at"],
    example: "2026-12-14",
    validate: (value) =>
      Number.isNaN(Date.parse(value)) ? "Use a date such as 2026-12-14" : undefined,
    parse: (value) => new Date(value).toISOString(),
  },
];

interface ImportedOrder {
  id: string;
  customerName: string;
  customerEmail: string;
  city?: string;
  total: number;
  status?: OrderStatus;
  channel?: SalesChannel;
  payment?: PaymentMethod;
  placedAt?: string;
}

/**
 * Orders: every order with server-side paging, sorting, search and filters, bulk status
 * changes, CSV and JSON export, CSV import and per-row actions.
 */
export function OrdersPage() {
  const store = useAdminStore();
  const { orders, ordersVersion, ordersChanged, customers, log, now } = store;
  const { navigate } = useDashboard();
  const { setStatus, remove } = useOrderActions();
  const [statusParam, setStatusParam] = useSearchParam("status");
  const status = isStatus(statusParam) ? statusParam : null;
  const [range, setRange] = useState<DateRangeValue | null>(null);
  const [summary, setSummary] = useState<OrdersSummary | null>(null);
  const [page, setPage] = useState<{ rows: Order[]; rowCount: number }>({ rows: [], rowCount: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sorting, setSorting] = useState<DataTableQuery["sorting"]>([]);
  const [pageSize, setPageSize] = useState(10);
  const [importOpen, setImportOpen] = useState(false);
  const request = useRef<AbortController | null>(null);
  const lastQuery = useRef<DataTableQuery | null>(null);

  const from = range ? localDay(range.from) : undefined;
  const to = range ? localDay(range.to) : undefined;

  // Counts for the status cards and facets follow the date range and every change to orders.
  useEffect(() => {
    let current = true;
    orders.summary({ ...(from ? { from } : {}), ...(to ? { to } : {}) }).then(
      (next) => {
        if (current) setSummary(next);
      },
      () => {
        // The cards keep their last counts; the table shows the error.
      },
    );
    return () => {
      current = false;
    };
  }, [orders, ordersVersion, from, to]);

  function load(query: DataTableQuery) {
    lastQuery.current = query;
    setSorting(query.sorting);
    setPageSize(query.pageSize);
    // Only the newest request may update the table.
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    setError(null);
    orders.list(toListQuery(query, status, range), controller.signal).then(
      (result) => {
        if (controller.signal.aborted) return;
        setPage(result);
        setLoading(false);
      },
      (reason: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          reason instanceof Error && reason.message
            ? reason.message
            : "The orders couldn't be loaded.",
        );
        setLoading(false);
      },
    );
  }

  const reload = () => {
    if (lastQuery.current) load(lastQuery.current);
  };

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const daysAgo = (days: number) => new Date(today.getTime() - days * 86_400_000);
  const presets: DateRangePreset[] = [
    { label: "Today", value: { from: today, to: today } },
    { label: "Last 7 days", value: { from: daysAgo(6), to: today } },
    { label: "Last 30 days", value: { from: daysAgo(29), to: today } },
    { label: "Last 90 days", value: { from: daysAgo(89), to: today } },
  ];

  async function importOrders(records: ImportedOrder[]) {
    const placed = records.map<Order>((record) => {
      const customer = customers.find(
        (entry) => entry.email.toLowerCase() === record.customerEmail.toLowerCase(),
      );
      return {
        id: record.id,
        customerId: customer?.id ?? `cus-import-${record.customerEmail.toLowerCase()}`,
        customerName: record.customerName,
        customerEmail: record.customerEmail,
        city: record.city ?? customer?.city ?? "Addis Ababa",
        placedAt: record.placedAt ?? now.toISOString(),
        channel: record.channel ?? "Online store",
        payment: record.payment ?? "telebirr",
        status: record.status ?? "paid",
        lines: [
          { productId: "imported", name: "Imported order", quantity: 1, unitPrice: record.total },
        ],
        items: 1,
        subtotal: record.total,
        shipping: 0,
        total: record.total,
      };
    });
    const added = await orders.import(placed);
    ordersChanged();
    reload();
    const skipped = placed.length - added;
    toast.success(`Imported ${count(added)} ${added === 1 ? "order" : "orders"}`, {
      ...(skipped > 0
        ? { description: `${count(skipped)} already existed and were left unchanged.` }
        : {}),
    });
    log({ action: "imported", target: `${count(added)} orders`, href: "/orders", tone: "info" });
  }

  const after = (done: boolean, clear: () => void) => {
    if (!done) return;
    clear();
    reload();
  };

  const facetCount = (counts: Record<string, number> | undefined, value: string) =>
    counts ? { count: counts[value] ?? 0 } : {};

  return (
    <DashboardPage
      title="Orders"
      description="Every order across the boutiques, the online store and wholesale, newest first."
      actions={
        <>
          <Button
            variant="outline"
            size="sm"
            startIcon={<Upload />}
            onClick={() => setImportOpen(true)}
          >
            Import
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <IconButton variant="outline" size="sm" label="More order actions">
                <Ellipsis />
              </IconButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-56">
              <DropdownMenuItem onSelect={() => navigate("/fulfillment")}>
                <PackageCheck aria-hidden="true" />
                Open the fulfillment board
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuLabel>Try it out</DropdownMenuLabel>
              <DropdownMenuItem
                onSelect={() => {
                  orders.failNextRequest();
                  reload();
                }}
              >
                <CloudOff aria-hidden="true" />
                Simulate an outage
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </>
      }
    >
      <OrdersTableContext value={{ reload }}>
        <section aria-label="Filters" className="grid gap-4">
          <StatusFilter
            value={status}
            onChange={(next) => setStatusParam(next)}
            summary={summary}
          />
          <div className="flex flex-wrap items-end gap-2">
            <Field className="w-full max-w-72">
              <FieldLabel>Placed between</FieldLabel>
              <DateRangePicker
                value={range}
                onValueChange={setRange}
                presets={presets}
                placeholder="Any date"
                maxDate={now}
                className="w-full"
              />
            </Field>
            {range ? (
              <Button variant="ghost" size="sm" endIcon={<X />} onClick={() => setRange(null)}>
                Any date
              </Button>
            ) : null}
          </div>
        </section>

        <DataTable
          // The status and dates are filters outside the table: a new set starts on page one.
          key={`${status ?? "all"}|${from ?? ""}|${to ?? ""}`}
          caption={
            status
              ? `${orderStatusMeta[status].label} orders`
              : range
                ? "Orders in the chosen dates"
                : "All orders"
          }
          columns={columns}
          data={page.rows}
          getRowId={(order) => order.id}
          getRowLabel={(order) => order.id}
          server={{ rowCount: page.rowCount, onQueryChange: load }}
          loading={loading}
          {...(error ? { error } : {})}
          onRetry={reload}
          searchable
          facets={[
            {
              columnId: "channel",
              title: "Channel",
              options: salesChannels.map((channel) => ({
                label: channel,
                value: channel,
                ...facetCount(summary?.channel, channel),
              })),
            },
            {
              columnId: "payment",
              title: "Payment",
              options: paymentMethods.map((method) => ({
                label: method,
                value: method,
                ...facetCount(summary?.payment, method),
              })),
            },
          ]}
          selectable
          bulkActions={(rows, clear) => {
            const ids = rows.map((order) => order.id);
            return (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  startIcon={<PackageOpen />}
                  onClick={() =>
                    void setStatus(ids, "processing").then((done) => after(done, clear))
                  }
                >
                  Start packing
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  startIcon={<Truck />}
                  onClick={() => void setStatus(ids, "shipped").then((done) => after(done, clear))}
                >
                  Mark as shipped
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  startIcon={<Ban />}
                  onClick={() =>
                    void setStatus(ids, "cancelled").then((done) => after(done, clear))
                  }
                >
                  Cancel…
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-destructive-emphasis hover:bg-destructive-soft"
                  startIcon={<Trash2 />}
                  onClick={() => void remove(ids).then((done) => after(done, clear))}
                >
                  Delete…
                </Button>
              </>
            );
          }}
          exportOptions={{
            filename: `aksum-orders-${localDay(now)}`,
            fetchAll: (query) => {
              const { sorting: order, search, filters } = toListQuery(query, status, range);
              return orders.listAll({ sorting: order, search, filters });
            },
          }}
          columnOrdering
          densityControl
          initialSorting={sorting}
          pageSize={pageSize}
          pageSizeOptions={[10, 25, 50, 100]}
          maxHeight="38rem"
          onRowClick={(order) => navigate(`/orders/${order.id}`)}
          locale="en-US"
          labels={{
            searchPlaceholder: "Search orders, customers, cities…",
            empty: "No orders match these filters.",
          }}
        />
      </OrdersTableContext>

      <CsvImportDialog<ImportedOrder>
        open={importOpen}
        onOpenChange={setImportOpen}
        fields={importFields}
        onImport={importOrders}
        templateFilename="aksum-orders-template"
        locale="en-US"
        labels={{
          title: "Import orders",
          description:
            "Bring in orders from another shop or a spreadsheet. Orders whose number already exists are skipped.",
        }}
      />
    </DashboardPage>
  );
}
