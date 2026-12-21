import { DashboardPage, useDashboard } from "@tibeb-ui/dashboard";
import { toast } from "@tibeb-ui/feedback";
import { Form, FormErrorSummary, FormField, FormSubmit, useZodForm } from "@tibeb-ui/forms";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  useConfirm,
} from "@tibeb-ui/overlays";
import {
  CsvImportDialog,
  DataTable,
  createColumnHelper,
  type CsvImportField,
  type DataTableFacet,
} from "@tibeb-ui/tables";
import {
  Button,
  Card,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  IconButton,
  Input,
  SegmentedControl,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
} from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import {
  BellOff,
  BellRing,
  Crown,
  HeartHandshake,
  Hourglass,
  LayoutGrid,
  Mail,
  Megaphone,
  MoreHorizontal,
  Pencil,
  Search,
  Sparkles,
  Table2,
  Trash2,
  Upload,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import { createContext, use, useId, useRef, useState } from "react";
import { z } from "zod";
import { PersonAvatar, PersonCell } from "../components/people.js";
import { SegmentBadge, segmentMeta } from "../components/status.js";
import { isoDay } from "../data/metrics.js";
import type { Customer, CustomerSegment } from "../data/types.js";
import { count, date, money, percent, timeAgo } from "../lib/format.js";
import { useSearchParam } from "../router.js";
import { useAdminStore } from "../state/store.js";

const segments: readonly CustomerSegment[] = ["VIP", "Loyal", "New", "At risk"];
const countries = [
  "Ethiopia",
  "United States",
  "United Kingdom",
  "United Arab Emirates",
  "Canada",
] as const;

const segmentIcon: Record<CustomerSegment, LucideIcon> = {
  VIP: Crown,
  Loyal: HeartHandshake,
  New: Sparkles,
  "At risk": Hourglass,
};

const eyebrow = "text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase";

/** What the table's cells can do, so the column definitions can live outside the component. */
interface CustomerActions {
  edit: (customer: Customer, opener: HTMLElement | null) => void;
  remove: (customers: Customer[], done?: () => void) => void;
  now: Date;
}

const ActionsContext = createContext<CustomerActions | null>(null);

function useActions(): CustomerActions {
  const actions = use(ActionsContext);
  if (!actions) throw new Error("Customer cells must render inside the customers page.");
  return actions;
}

function NameCell({ customer }: { customer: Customer }) {
  const { edit } = useActions();
  return (
    <PersonCell
      name={customer.name}
      detail={customer.id.toUpperCase()}
      className="min-w-52"
      action={
        <button
          type="button"
          onClick={(event) => edit(customer, event.currentTarget)}
          className="rounded-sm text-start font-medium underline-offset-4 outline-none hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {customer.name}
        </button>
      }
    />
  );
}

function LastOrderCell({ customer }: { customer: Customer }) {
  const { now } = useActions();
  if (!customer.lastOrderAt) return <span className="text-muted-foreground">No orders yet</span>;
  return (
    <time dateTime={customer.lastOrderAt} title={date(customer.lastOrderAt)}>
      {timeAgo(customer.lastOrderAt, now)}
    </time>
  );
}

function RowActions({ customer }: { customer: Customer }) {
  const { edit, remove } = useActions();
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <IconButton ref={trigger} size="sm" label={`Actions for ${customer.name}`}>
          <MoreHorizontal />
        </IconButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-44">
        <DropdownMenuItem onSelect={() => edit(customer, trigger.current)}>
          <Pencil aria-hidden="true" />
          Edit details
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href={`mailto:${customer.email}`}>
            <Mail aria-hidden="true" />
            Email {customer.name.split(" ")[0]}
          </a>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={() => remove([customer])}>
          <Trash2 aria-hidden="true" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

const column = createColumnHelper<Customer>();

// Defined once, outside the page, so cells keep their state between renders.
const columns = [
  column.accessor("name", {
    header: "Customer",
    cell: (info) => <NameCell customer={info.row.original} />,
    enableHiding: false,
  }),
  column.accessor("email", {
    header: "Contact",
    cell: (info) => (
      <span className="grid min-w-56">
        <span className="truncate">{info.getValue()}</span>
        <span className="text-xs text-muted-foreground tabular-nums">
          {info.row.original.phone}
        </span>
      </span>
    ),
  }),
  column.accessor("segment", {
    header: "Segment",
    cell: (info) => <SegmentBadge segment={info.getValue()} />,
  }),
  column.accessor("country", {
    header: "Location",
    cell: (info) => (
      <span className="grid whitespace-nowrap">
        <span>{info.row.original.city}</span>
        <span className="text-xs text-muted-foreground">{info.getValue()}</span>
      </span>
    ),
    meta: { exportValue: (row: Customer) => `${row.city}, ${row.country}` },
  }),
  column.accessor("orders", {
    header: "Orders",
    enableGlobalFilter: false,
    meta: { align: "end", className: "tabular-nums" },
  }),
  column.accessor("lifetimeValue", {
    header: "Lifetime value",
    enableGlobalFilter: false,
    cell: (info) => <span className="font-medium">{money(info.getValue())}</span>,
    meta: { align: "end", className: "tabular-nums whitespace-nowrap" },
  }),
  column.accessor((row) => row.lastOrderAt ?? "", {
    id: "lastOrderAt",
    header: "Last order",
    enableGlobalFilter: false,
    cell: (info) => <LastOrderCell customer={info.row.original} />,
    meta: { className: "whitespace-nowrap" },
  }),
  column.accessor("joinedAt", {
    header: "Joined",
    enableGlobalFilter: false,
    cell: (info) => <time dateTime={info.getValue()}>{date(info.getValue())}</time>,
    meta: { className: "whitespace-nowrap" },
  }),
  column.accessor("marketingOptIn", {
    header: "Marketing",
    enableGlobalFilter: false,
    cell: (info) =>
      info.getValue() ? (
        <span className="inline-flex items-center gap-1.5">
          <BellRing aria-hidden="true" className="size-3.5 text-success" />
          Subscribed
        </span>
      ) : (
        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
          <BellOff aria-hidden="true" className="size-3.5" />
          Not subscribed
        </span>
      ),
    meta: {
      className: "whitespace-nowrap",
      exportValue: (row: Customer) => (row.marketingOptIn ? "Yes" : "No"),
    },
  }),
  column.display({
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    cell: (info) => <RowActions customer={info.row.original} />,
    enableHiding: false,
    meta: { title: "Actions", align: "end", className: "w-12", export: false },
  }),
];

const customerSchema = z.object({
  name: z.string().trim().min(2, "Enter the customer's full name"),
  email: z.email("Enter an email like name@example.com"),
  phone: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || /^\+?[\d\s()-]{7,20}$/.test(value),
      "Enter a phone number like +251 911 234 567",
    ),
  city: z.string().trim().min(2, "Enter the city"),
  country: z.enum(countries, "Choose a country"),
  segment: z.enum(["VIP", "Loyal", "New", "At risk"], "Choose a segment"),
  marketingOptIn: z.boolean(),
});

function CustomerForm({
  customer,
  existingEmails,
  onSaved,
}: {
  customer: Customer | undefined;
  existingEmails: ReadonlySet<string>;
  onSaved: (customer: Customer) => void;
}) {
  const { now } = useAdminStore();
  const form = useZodForm(customerSchema, {
    defaultValues: customer
      ? {
          name: customer.name,
          email: customer.email,
          phone: customer.phone,
          city: customer.city,
          country: (countries as readonly string[]).includes(customer.country)
            ? (customer.country as (typeof countries)[number])
            : "Ethiopia",
          segment: customer.segment,
          marketingOptIn: customer.marketingOptIn,
        }
      : {
          name: "",
          email: "",
          phone: "",
          city: "Addis Ababa",
          country: "Ethiopia",
          segment: "New",
          marketingOptIn: true,
        },
  });

  return (
    <Form
      form={form}
      aria-label={customer ? `Edit ${customer.name}` : "New customer"}
      className="flex min-h-0 flex-1 flex-col"
      onSubmit={(values) => {
        const email = values.email.toLowerCase();
        if (email !== customer?.email.toLowerCase() && existingEmails.has(email)) {
          form.setError("email", { message: "Another customer already uses this email" });
          form.setFocus("email");
          return;
        }
        onSaved({
          ...(customer ?? {
            id: `cus-${String(now.getTime()).slice(-6)}${String(existingEmails.size)}`,
            orders: 0,
            lifetimeValue: 0,
            joinedAt: now.toISOString(),
            lastOrderAt: null,
          }),
          ...values,
          email,
        });
      }}
    >
      <DrawerBody className="grid content-start gap-5">
        <FormErrorSummary />
        <FormField
          control={form.control}
          name="name"
          label="Full name"
          required
          render={({ field }) => <Input autoComplete="name" {...field} />}
        />
        <FormField
          control={form.control}
          name="email"
          label="Email"
          required
          render={({ field }) => <Input type="email" autoComplete="email" {...field} />}
        />
        <FormField
          control={form.control}
          name="phone"
          label="Phone"
          description="Include the country code for customers abroad."
          render={({ field }) => <Input type="tel" autoComplete="tel" {...field} />}
        />
        <div className="grid gap-5 @sm:grid-cols-2">
          <FormField
            control={form.control}
            name="city"
            label="City"
            required
            render={({ field }) => <Input autoComplete="address-level2" {...field} />}
          />
          <FormField
            control={form.control}
            name="country"
            label="Country"
            required
            render={({ field: { value, onChange, onBlur, ref, name, disabled } }) => (
              <Select value={value} onValueChange={onChange} name={name} disabled={disabled}>
                <SelectTrigger ref={ref} onBlur={onBlur}>
                  <SelectValue placeholder="Choose a country" />
                </SelectTrigger>
                <SelectContent>
                  {countries.map((country) => (
                    <SelectItem key={country} value={country}>
                      {country}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="segment"
          label="Segment"
          description="Segments update from order history; set one by hand for a new VIP."
          render={({ field: { value, onChange, onBlur, ref, name, disabled } }) => (
            <Select value={value} onValueChange={onChange} name={name} disabled={disabled}>
              <SelectTrigger ref={ref} onBlur={onBlur}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {segments.map((segment) => (
                  <SelectItem key={segment} value={segment}>
                    {segment}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        <FormField
          control={form.control}
          name="marketingOptIn"
          label="Send collection launches and private-sale invitations"
          orientation="horizontal"
          render={({ field: { value, onChange, ...field } }) => (
            <Switch checked={value} onCheckedChange={onChange} {...field} />
          )}
        />
      </DrawerBody>
      <DrawerFooter>
        <DrawerClose asChild>
          <Button variant="outline">Cancel</Button>
        </DrawerClose>
        <FormSubmit loadingText="Saving…">{customer ? "Save changes" : "Add customer"}</FormSubmit>
      </DrawerFooter>
    </Form>
  );
}

const importFields: CsvImportField[] = [
  {
    key: "name",
    label: "Name",
    required: true,
    aliases: ["full name", "customer"],
    example: "Hirut Bekele",
  },
  {
    key: "email",
    label: "Email",
    required: true,
    aliases: ["e-mail", "mail"],
    example: "hirut.bekele@example.com",
    validate: (value) =>
      z.email().safeParse(value).success ? undefined : "Enter a valid email address",
  },
  { key: "phone", label: "Phone", aliases: ["mobile", "telephone"], example: "+251 911 234 567" },
  { key: "city", label: "City", aliases: ["town"], example: "Addis Ababa" },
  { key: "country", label: "Country", example: "Ethiopia" },
  {
    key: "segment",
    label: "Segment",
    example: "New",
    validate: (value) =>
      segments.some((segment) => segment.toLowerCase() === value.toLowerCase())
        ? undefined
        : "Use VIP, Loyal, New or At risk",
    parse: (value) =>
      segments.find((segment) => segment.toLowerCase() === value.toLowerCase()) ?? "New",
  },
];

interface ImportedCustomer {
  name: string;
  email: string;
  phone?: string;
  city?: string;
  country?: string;
  segment?: CustomerSegment;
}

const PAGE = 12;

export function CustomersPage() {
  const store = useAdminStore();
  const confirm = useConfirm();
  const { navigate, focusMain } = useDashboard();
  const [creating] = useSearchParam("new");
  const [editId] = useSearchParam("edit");
  const opener = useRef<HTMLElement | null>(null);
  const [segment, setSegment] = useState<CustomerSegment | null>(null);
  const [view, setView] = useState<"table" | "cards">("table");
  const [importOpen, setImportOpen] = useState(false);
  const [cardSearch, setCardSearch] = useState("");
  const [shown, setShown] = useState(PAGE);
  const headingId = useId();

  const editing =
    editId === null ? undefined : store.customers.find((customer) => customer.id === editId);
  const editorOpen = creating !== null || editing !== undefined;
  const existingEmails = new Set(store.customers.map((customer) => customer.email.toLowerCase()));

  const totalValue = store.customers.reduce((sum, customer) => sum + customer.lifetimeValue, 0);
  const bySegment = segments.map((name) => {
    const members = store.customers.filter((customer) => customer.segment === name);
    const value = members.reduce((sum, customer) => sum + customer.lifetimeValue, 0);
    return { name, members: members.length, share: totalValue > 0 ? value / totalValue : 0 };
  });
  const visible = segment
    ? store.customers.filter((customer) => customer.segment === segment)
    : store.customers;

  const actions: CustomerActions = {
    now: store.now,
    edit: (customer, element) => {
      opener.current = element;
      navigate(`/customers?edit=${encodeURIComponent(customer.id)}`);
    },
    remove: (list, done) => {
      void (async () => {
        const one = list.length === 1 ? list[0] : undefined;
        const confirmed = await confirm({
          title: one ? `Delete ${one.name}?` : `Delete ${count(list.length)} customers?`,
          description:
            "Their orders stay in the order history, but the profile, notes and marketing preferences are removed. This can't be undone.",
          confirmLabel: one ? "Delete customer" : `Delete ${count(list.length)} customers`,
          tone: "destructive",
        });
        if (!confirmed) return;
        store.removeCustomers(list.map((customer) => customer.id));
        done?.();
        toast.success(one ? `${one.name} deleted` : `${count(list.length)} customers deleted`);
        store.log({
          action: "deleted",
          target: one ? one.name : `${count(list.length)} customers`,
          href: "/customers",
          tone: "destructive",
        });
      })();
    },
  };

  const facets: DataTableFacet[] = [
    {
      columnId: "segment",
      title: "Segment",
      options: segments.map((name) => ({ label: name, value: name })),
    },
    {
      columnId: "country",
      title: "Country",
      options: [...new Set(store.customers.map((customer) => customer.country))]
        .sort()
        .map((country) => ({ label: country, value: country })),
    },
  ];

  const term = cardSearch.trim().toLowerCase();
  const cardMatches = term
    ? visible.filter((customer) =>
        `${customer.name} ${customer.email} ${customer.city}`.toLowerCase().includes(term),
      )
    : visible;

  function closeEditor() {
    navigate("/customers");
  }

  return (
    <DashboardPage
      title="Customers"
      description="Everyone who has bought from the atelier, by how they shop."
      actions={
        <>
          <Button variant="outline" startIcon={<Upload />} onClick={() => setImportOpen(true)}>
            Import CSV
          </Button>
          <Button
            startIcon={<UserPlus />}
            onClick={(event) => {
              opener.current = event.currentTarget;
              navigate("/customers?new");
            }}
          >
            Add customer
          </Button>
        </>
      }
    >
      <ActionsContext value={actions}>
        <section
          aria-label="Segments"
          className="grid gap-3 @lg/page:grid-cols-2 @4xl/page:grid-cols-4"
        >
          {bySegment.map(({ name, members, share }) => {
            const Icon = segmentIcon[name];
            const active = segment === name;
            return (
              <button
                key={name}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setSegment(active ? null : name);
                  setShown(PAGE);
                }}
                className={cn(
                  "group relative grid gap-3 overflow-hidden rounded-xl border bg-surface p-5 text-start shadow-sm transition-colors",
                  "outline-none hover:border-primary/50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
                  active &&
                    "border-primary bg-linear-to-br from-primary-soft via-surface to-accent-soft ring-1 ring-primary",
                )}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className={eyebrow}>{name}</span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "grid size-9 place-items-center rounded-full bg-muted text-muted-foreground transition-colors",
                      active && "bg-primary text-primary-foreground",
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                </span>
                <span className="flex items-baseline gap-2">
                  <span className="font-heading text-3xl font-semibold tracking-tight tabular-nums">
                    {count(members)}
                  </span>
                  <span className="text-sm text-muted-foreground">customers</span>
                </span>
                <span className="grid gap-1.5">
                  <span aria-hidden="true" className="h-1 overflow-hidden rounded-full bg-muted">
                    <span
                      className="block h-full rounded-full bg-primary"
                      style={{ width: `${String(Math.round(share * 100))}%` }}
                    />
                  </span>
                  <span className="text-xs text-muted-foreground">
                    <span className="font-medium text-foreground tabular-nums">
                      {percent(share, 0)}
                    </span>{" "}
                    of lifetime value · {segmentMeta[name].description}
                  </span>
                </span>
              </button>
            );
          })}
        </section>

        <section aria-labelledby={headingId} className="grid gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="grid gap-0.5">
              <h2 id={headingId} className="font-heading text-lg font-semibold">
                {segment ? `${segment} customers` : "All customers"}
              </h2>
              <p className="text-sm text-muted-foreground">
                {count(visible.length)} of {count(store.customers.length)}
                {segment ? (
                  <>
                    {" · "}
                    <button
                      type="button"
                      onClick={() => setSegment(null)}
                      className="rounded-sm font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
                    >
                      Show everyone
                    </button>
                  </>
                ) : null}
              </p>
            </div>
            <SegmentedControl
              aria-label="View"
              value={view}
              onValueChange={setView}
              options={[
                {
                  value: "table",
                  label: (
                    <>
                      <Table2 aria-hidden="true" className="size-3.5" />
                      Table
                    </>
                  ),
                },
                {
                  value: "cards",
                  label: (
                    <>
                      <LayoutGrid aria-hidden="true" className="size-3.5" />
                      Cards
                    </>
                  ),
                },
              ]}
            />
          </div>

          {view === "table" ? (
            <DataTable
              caption="Customers"
              hideCaption
              columns={columns}
              data={visible}
              getRowId={(customer) => customer.id}
              getRowLabel={(customer) => customer.name}
              searchable
              labels={{
                searchPlaceholder: "Search name, email or city…",
                empty: "No customers match these filters.",
              }}
              facets={facets}
              selectable
              bulkActions={(rows, clear) => (
                <>
                  <Button
                    size="sm"
                    variant="outline"
                    startIcon={<Megaphone />}
                    onClick={() => {
                      const reachable = rows.filter((row) => row.marketingOptIn).length;
                      toast.success(`${count(reachable)} customers added to the Genna campaign`, {
                        description:
                          reachable < rows.length
                            ? `${count(rows.length - reachable)} skipped: not subscribed to marketing.`
                            : "Everyone chosen is subscribed.",
                      });
                      clear();
                    }}
                  >
                    Add to campaign
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    startIcon={<Trash2 />}
                    onClick={() => actions.remove(rows, clear)}
                  >
                    Delete
                  </Button>
                </>
              )}
              exportOptions={{ filename: `aksum-customers-${isoDay(store.now)}` }}
              columnOrdering
              densityControl
              pageSize={10}
              pageSizeOptions={[10, 25, 50, 100]}
              initialSorting={[{ id: "lifetimeValue", desc: true }]}
              locale="en-US"
            />
          ) : (
            <div className="grid gap-4">
              <div className="relative w-full @lg/page:w-72">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  type="search"
                  aria-label="Search customers"
                  placeholder="Search name, email or city…"
                  value={cardSearch}
                  onChange={(event) => {
                    setCardSearch(event.target.value);
                    setShown(PAGE);
                  }}
                  className="ps-8"
                />
              </div>
              {cardMatches.length === 0 ? (
                <p className="rounded-xl border border-dashed px-6 py-12 text-center text-sm text-muted-foreground">
                  No customers match “{cardSearch}”.
                </p>
              ) : (
                <ul className="grid gap-4 @lg/page:grid-cols-2 @4xl/page:grid-cols-3">
                  {cardMatches.slice(0, shown).map((customer) => (
                    <li key={customer.id}>
                      <CustomerCard customer={customer} />
                    </li>
                  ))}
                </ul>
              )}
              <p role="status" className="text-center text-sm text-muted-foreground">
                Showing {count(Math.min(shown, cardMatches.length))} of {count(cardMatches.length)}
              </p>
              {shown < cardMatches.length ? (
                <Button
                  variant="outline"
                  className="justify-self-center"
                  onClick={() => setShown((current) => current + PAGE)}
                >
                  Show {count(Math.min(PAGE, cardMatches.length - shown))} more
                </Button>
              ) : null}
            </div>
          )}
        </section>

        <Drawer
          open={editorOpen}
          onOpenChange={(open) => {
            if (!open) closeEditor();
          }}
        >
          <DrawerContent
            side="end"
            size="md"
            className="@container"
            // The page's buttons are not Radix triggers: return focus to whichever opened it.
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              const element = opener.current;
              opener.current = null;
              if (element?.isConnected) element.focus();
              else focusMain();
            }}
          >
            <DrawerHeader>
              <DrawerTitle>{editing ? `Edit ${editing.name}` : "Add a customer"}</DrawerTitle>
              <DrawerDescription>
                {editing
                  ? `Customer since ${date(editing.joinedAt)} · ${count(editing.orders)} orders`
                  : "Add a customer met in a boutique or by phone. They can sign in with this email."}
              </DrawerDescription>
            </DrawerHeader>
            {editorOpen ? (
              <CustomerForm
                key={editing?.id ?? "new"}
                customer={editing}
                existingEmails={existingEmails}
                onSaved={(customer) => {
                  store.saveCustomer(customer);
                  toast.success(editing ? `${customer.name} updated` : `${customer.name} added`, {
                    description: editing ? undefined : `${customer.segment} · ${customer.city}`,
                  });
                  store.log({
                    action: editing ? "updated" : "added customer",
                    target: customer.name,
                    href: "/customers",
                    tone: editing ? "neutral" : "success",
                  });
                  closeEditor();
                }}
              />
            ) : null}
          </DrawerContent>
        </Drawer>

        <CsvImportDialog<ImportedCustomer>
          open={importOpen}
          onOpenChange={setImportOpen}
          fields={importFields}
          templateFilename="aksum-customers-template"
          locale="en-US"
          labels={{ title: "Import customers" }}
          onImport={(records) => {
            const stamp = String(store.now.getTime()).slice(-5);
            const added = store.importCustomers(
              records.map((record, index) => ({
                id: `cus-i${stamp}${String(index)}`,
                name: record.name,
                email: record.email.toLowerCase(),
                phone: record.phone ?? "",
                city: record.city ?? "Addis Ababa",
                country: record.country ?? "Ethiopia",
                segment: record.segment ?? "New",
                orders: 0,
                lifetimeValue: 0,
                joinedAt: store.now.toISOString(),
                lastOrderAt: null,
                marketingOptIn: false,
              })),
            );
            const skipped = records.length - added;
            toast.success(`${count(added)} customers imported`, {
              description:
                skipped > 0
                  ? `${count(skipped)} skipped: their email is already on file.`
                  : "Marketing is off until each customer opts in.",
            });
            if (added > 0) {
              store.log({
                action: "imported",
                target: `${count(added)} customers`,
                href: "/customers",
                tone: "info",
              });
            }
          }}
        />
      </ActionsContext>
    </DashboardPage>
  );
}

function CustomerCard({ customer }: { customer: Customer }) {
  const { edit, remove, now } = useActions();
  const titleId = useId();
  return (
    <Card
      aria-labelledby={titleId}
      role="group"
      className="relative grid h-full gap-4 overflow-hidden rounded-xl p-5"
    >
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-16 bg-linear-to-br from-primary-soft via-surface to-accent-soft"
      />
      <div className="relative flex items-start gap-3">
        <PersonAvatar name={customer.name} size="lg" className="ring-4 ring-surface" />
        <div className="grid min-w-0 flex-1 gap-0.5">
          <h3 id={titleId} className="truncate font-heading text-base font-semibold">
            {customer.name}
          </h3>
          <p className="truncate text-xs text-muted-foreground">
            {customer.city}, {customer.country}
          </p>
        </div>
        <SegmentBadge segment={customer.segment} />
      </div>
      <dl className="relative grid grid-cols-3 gap-2 rounded-lg border bg-background/60 p-3 text-center">
        <div className="grid gap-0.5">
          <dt className="text-[0.6875rem] tracking-wide text-muted-foreground uppercase">Value</dt>
          <dd className="text-sm font-semibold tabular-nums">{money(customer.lifetimeValue)}</dd>
        </div>
        <div className="grid gap-0.5">
          <dt className="text-[0.6875rem] tracking-wide text-muted-foreground uppercase">Orders</dt>
          <dd className="text-sm font-semibold tabular-nums">{count(customer.orders)}</dd>
        </div>
        <div className="grid gap-0.5">
          <dt className="text-[0.6875rem] tracking-wide text-muted-foreground uppercase">Last</dt>
          <dd className="truncate text-sm font-semibold">
            {customer.lastOrderAt ? timeAgo(customer.lastOrderAt, now) : "None"}
          </dd>
        </div>
      </dl>
      <div className="relative flex items-center gap-2">
        <p className="min-w-0 flex-1 truncate text-xs text-muted-foreground">{customer.email}</p>
        <IconButton asChild size="sm" variant="outline" label={`Email ${customer.name}`}>
          <a href={`mailto:${customer.email}`}>
            <Mail />
          </a>
        </IconButton>
        <IconButton
          size="sm"
          variant="outline"
          label={`Edit ${customer.name}`}
          onClick={(event) => edit(customer, event.currentTarget)}
        >
          <Pencil />
        </IconButton>
        <IconButton
          size="sm"
          variant="outline"
          label={`Delete ${customer.name}`}
          onClick={() => remove([customer])}
          className="hover:text-destructive"
        >
          <Trash2 />
        </IconButton>
      </div>
    </Card>
  );
}
