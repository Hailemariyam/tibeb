import { toast } from "@tibeb-ui/feedback";
import { createColumnHelper, DataTable, downloadFile, toCsv } from "@tibeb-ui/tables";
import {
  Badge,
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  IconButton,
  Label,
  Progress,
  RadioGroup,
  RadioGroupItem,
} from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { Check, Crown, Download, Gem, Smartphone, Sparkles, WalletCards } from "lucide-react";
import { useId, useState } from "react";
import { date, LOCALE, money, percent } from "../../lib/format.js";
import { useAdminStore } from "../../state/store.js";
import { Eyebrow, SettingsCard, wait } from "./shared.js";

type PlanId = "atelier" | "maison" | "haute";

const plans: Record<
  PlanId,
  { name: string; price: number; orders: number; seats: number; storage: number; perks: string[] }
> = {
  atelier: {
    name: "Atelier",
    price: 4_900,
    orders: 1_500,
    seats: 5,
    storage: 10,
    perks: ["One boutique", "Online store", "Email support"],
  },
  maison: {
    name: "Maison",
    price: 12_900,
    orders: 5_000,
    seats: 15,
    storage: 50,
    perks: ["Three boutiques", "Wholesale price lists", "Priority support"],
  },
  haute: {
    name: "Haute",
    price: 29_900,
    orders: 25_000,
    seats: 50,
    storage: 250,
    perks: ["Unlimited boutiques", "Dedicated account manager", "Custom reports"],
  },
};

const paymentMethods = [
  { id: "telebirr", label: "telebirr business wallet", detail: "Ending 4421", icon: Smartphone },
  { id: "cbe", label: "CBE Birr", detail: "Ending 0187", icon: WalletCards },
  {
    id: "card",
    label: "Visa business card",
    detail: "Ending 9012, expires 08/28",
    icon: WalletCards,
  },
] as const;
type MethodId = (typeof paymentMethods)[number]["id"];

interface Invoice {
  id: string;
  issued: string;
  period: string;
  plan: string;
  amount: number;
  status: "paid" | "due";
}

function buildInvoices(now: Date): Invoice[] {
  return Array.from({ length: 12 }, (_, index) => {
    const issued = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - index, 1));
    const month = issued.toLocaleDateString(LOCALE, {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
    const plan = index < 7 ? plans.maison : plans.atelier;
    return {
      id: `INV-${String(issued.getUTCFullYear())}-${String(issued.getUTCMonth() + 1).padStart(2, "0")}`,
      issued: issued.toISOString(),
      period: month,
      plan: plan.name,
      // Fifteen percent VAT on top of the plan price.
      amount: Math.round(plan.price * 1.15),
      status: index === 0 ? "due" : "paid",
    };
  });
}

function downloadInvoice(invoice: Invoice) {
  const rows = [
    ["Invoice", invoice.id],
    ["Issued", date(invoice.issued)],
    ["Period", invoice.period],
    ["Plan", invoice.plan],
    ["Amount (ETB, incl. 15% VAT)", invoice.amount],
    ["Status", invoice.status === "paid" ? "Paid" : "Due"],
  ];
  downloadFile(`${invoice.id}.csv`, toCsv(rows), "text/csv;charset=utf-8");
}

const column = createColumnHelper<Invoice>();
const invoiceColumns = [
  column.accessor("id", {
    header: "Invoice",
    cell: (info) => <span className="font-medium">{info.getValue()}</span>,
  }),
  column.accessor("issued", {
    header: "Issued",
    meta: { exportValue: (row: Invoice) => row.issued.slice(0, 10) },
    cell: (info) => date(info.getValue()),
  }),
  column.accessor("period", { header: "Period", enableSorting: false }),
  column.accessor("plan", { header: "Plan" }),
  column.accessor("amount", {
    header: "Amount",
    meta: { align: "end" },
    cell: (info) => <span className="tabular-nums">{money(info.getValue())}</span>,
  }),
  column.accessor("status", {
    header: "Status",
    cell: (info) =>
      info.getValue() === "paid" ? (
        <Badge tone="success" appearance="soft" className="gap-1">
          <Check aria-hidden="true" className="size-3" />
          Paid
        </Badge>
      ) : (
        <Badge tone="warning" appearance="soft">
          Due {date(info.row.original.issued)}
        </Badge>
      ),
  }),
  column.display({
    id: "download",
    header: () => <span className="sr-only">Download</span>,
    meta: { align: "end", className: "w-12" },
    cell: ({ row }) => (
      <IconButton
        size="sm"
        label={`Download ${row.original.id}`}
        onClick={() => downloadInvoice(row.original)}
      >
        <Download />
      </IconButton>
    ),
  }),
];

function Meter({
  label,
  used,
  limit,
  unit,
}: {
  label: string;
  used: number;
  limit: number;
  unit?: string;
}) {
  const id = useId();
  const share = used / limit;
  const format = (value: number) =>
    `${new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 1 }).format(value)}${unit ? ` ${unit}` : ""}`;
  return (
    <div className="grid gap-2">
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span id={id} className="font-medium">
          {label}
        </span>
        <span className="text-muted-foreground tabular-nums">
          {format(used)} of {format(limit)}
        </span>
      </div>
      <Progress
        aria-labelledby={id}
        aria-valuetext={`${percent(share, 0)} used`}
        value={share * 100}
        tone={share > 0.9 ? "destructive" : share > 0.75 ? "warning" : "primary"}
        size="sm"
      />
      <span className="text-xs text-muted-foreground">{percent(share, 0)} used</span>
    </div>
  );
}

export function BillingSettings() {
  const { now, dataset, team, log } = useAdminStore();
  const methodId = useId();
  const [plan, setPlan] = useState<PlanId>("maison");
  const [choice, setChoice] = useState<PlanId>("maison");
  const [planOpen, setPlanOpen] = useState(false);
  const [changing, setChanging] = useState(false);
  const [method, setMethod] = useState<MethodId>("telebirr");
  const [methodChoice, setMethodChoice] = useState<MethodId>("telebirr");
  const [methodOpen, setMethodOpen] = useState(false);
  const [invoices] = useState(() => buildInvoices(now));
  const current = plans[plan];
  const renewal = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
  const month = now.toISOString().slice(0, 7);
  const ordersThisMonth = dataset.orders.filter((order) => order.placedAt.startsWith(month)).length;
  const payment = paymentMethods.find((entry) => entry.id === method)!;
  const PaymentIcon = payment.icon;

  return (
    <>
      <div className="grid gap-4 @4xl/page:grid-cols-[3fr_2fr]">
        <section
          aria-labelledby={`${methodId}-plan`}
          className="relative grid gap-5 overflow-hidden rounded-2xl border border-primary/25 bg-linear-to-br from-primary-soft via-surface to-accent-soft p-6 shadow-sm"
        >
          <Gem
            aria-hidden="true"
            strokeWidth={0.75}
            className="pointer-events-none absolute -end-6 -top-6 size-40 text-primary/10"
          />
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="grid gap-1">
              <Eyebrow>Current plan</Eyebrow>
              <h2
                id={`${methodId}-plan`}
                className="flex items-center gap-2 font-heading text-3xl font-semibold tracking-tight"
              >
                <Crown aria-hidden="true" className="size-6 text-primary" />
                {current.name}
              </h2>
            </div>
            <Badge tone="primary" appearance="solid">
              Renews {date(renewal)}
            </Badge>
          </div>
          <p className="font-heading text-4xl font-semibold tracking-tight tabular-nums">
            {money(current.price)}
            <span className="ms-1 font-sans text-base font-normal text-muted-foreground">
              / month, plus VAT
            </span>
          </p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {current.perks.map((perk) => (
              <li key={perk} className="flex items-center gap-1.5">
                <Check aria-hidden="true" className="size-4 text-primary" />
                {perk}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            <Button
              startIcon={<Sparkles />}
              onClick={() => {
                setChoice(plan);
                setPlanOpen(true);
              }}
            >
              Change plan
            </Button>
          </div>
        </section>

        <SettingsCard title="Usage this month" description={`Resets on ${date(renewal)}.`}>
          <div className="grid gap-5">
            <Meter label="Orders" used={ordersThisMonth} limit={current.orders} />
            <Meter label="Team seats" used={team.length} limit={current.seats} />
            <Meter label="Photo storage" used={18.4} limit={current.storage} unit="GB" />
          </div>
        </SettingsCard>
      </div>

      <SettingsCard
        title="Payment method"
        description="Charged on the first of each month."
        footer={
          <Button
            variant="outline"
            onClick={() => {
              setMethodChoice(method);
              setMethodOpen(true);
            }}
          >
            Change payment method
          </Button>
        }
      >
        <div className="flex items-center gap-4">
          <span
            aria-hidden="true"
            className="grid h-12 w-16 place-items-center rounded-lg bg-linear-to-br from-secondary to-primary text-secondary-foreground shadow-sm"
          >
            <PaymentIcon className="size-5" />
          </span>
          <div className="grid gap-0.5">
            <p className="font-medium">{payment.label}</p>
            <p className="text-sm text-muted-foreground">{payment.detail}</p>
          </div>
        </div>
      </SettingsCard>

      <section aria-labelledby={`${methodId}-invoices`} className="grid gap-3">
        <h2
          id={`${methodId}-invoices`}
          className="font-heading text-xl font-semibold tracking-tight"
        >
          Invoices
        </h2>
        <DataTable
          caption="Invoices for the last 12 months"
          hideCaption
          columns={invoiceColumns}
          data={invoices}
          getRowId={(row) => row.id}
          getRowLabel={(row) => row.id}
          pageSize={6}
          pageSizeOptions={[6, 12]}
          exportOptions={{ filename: "aksum-invoices", formats: ["csv"] }}
          columnVisibility={false}
          locale={LOCALE}
        />
      </section>

      <Dialog open={planOpen} onOpenChange={setPlanOpen}>
        <DialogContent size="xl">
          <DialogHeader>
            <DialogTitle>Choose a plan</DialogTitle>
            <DialogDescription>
              Upgrades apply now and are charged pro rata; downgrades apply at renewal.
            </DialogDescription>
          </DialogHeader>
          <RadioGroup
            aria-label="Plan"
            value={choice}
            onValueChange={(value) => setChoice(value as PlanId)}
            className="grid gap-3 @container sm:grid-cols-3"
          >
            {(Object.keys(plans) as PlanId[]).map((id) => {
              const option = plans[id];
              const itemId = `${methodId}-${id}`;
              return (
                <label
                  key={id}
                  htmlFor={itemId}
                  className={cn(
                    "relative grid cursor-pointer content-start gap-3 rounded-xl border p-4 transition-colors",
                    choice === id
                      ? "border-primary bg-primary-soft ring-1 ring-primary"
                      : "hover:border-primary/50",
                  )}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-heading text-lg font-semibold">{option.name}</span>
                    <RadioGroupItem id={itemId} value={id} />
                  </span>
                  <span className="font-heading text-2xl font-semibold tabular-nums">
                    {money(option.price)}
                    <span className="font-sans text-sm font-normal text-muted-foreground">
                      {" "}
                      / month
                    </span>
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {new Intl.NumberFormat(LOCALE).format(option.orders)} orders, {option.seats}{" "}
                    seats, {option.storage} GB
                  </span>
                  <ul className="grid gap-1 text-sm">
                    {option.perks.map((perk) => (
                      <li key={perk} className="flex items-center gap-1.5">
                        <Check aria-hidden="true" className="size-3.5 text-primary" />
                        {perk}
                      </li>
                    ))}
                  </ul>
                  {id === plan ? (
                    <Badge appearance="outline" className="justify-self-start">
                      Current plan
                    </Badge>
                  ) : null}
                </label>
              );
            })}
          </RadioGroup>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button
              disabled={choice === plan}
              loading={changing}
              onClick={async () => {
                setChanging(true);
                await wait();
                setChanging(false);
                const next = plans[choice];
                setPlan(choice);
                setPlanOpen(false);
                log({
                  action: "changed the plan to",
                  target: next.name,
                  tone: "info",
                  href: "/settings/billing",
                });
                toast.success(`You're now on ${next.name}`, {
                  description: `${money(next.price)} a month from ${date(renewal)}.`,
                });
              }}
            >
              {choice === plan ? "Choose a different plan" : `Switch to ${plans[choice].name}`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={methodOpen} onOpenChange={setMethodOpen}>
        <DialogContent size="sm">
          <DialogHeader>
            <DialogTitle>Payment method</DialogTitle>
            <DialogDescription>Where the monthly charge comes from.</DialogDescription>
          </DialogHeader>
          <RadioGroup
            aria-label="Payment method"
            value={methodChoice}
            onValueChange={(value) => setMethodChoice(value as MethodId)}
            className="grid gap-2"
          >
            {paymentMethods.map((entry) => {
              const itemId = `${methodId}-method-${entry.id}`;
              return (
                <div key={entry.id} className="flex items-center gap-3 rounded-lg border p-3">
                  <RadioGroupItem id={itemId} value={entry.id} />
                  <Label htmlFor={itemId} className="grid flex-1 gap-0.5">
                    <span>{entry.label}</span>
                    <span className="text-xs font-normal text-muted-foreground">
                      {entry.detail}
                    </span>
                  </Label>
                </div>
              );
            })}
          </RadioGroup>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button
              onClick={() => {
                setMethod(methodChoice);
                setMethodOpen(false);
                toast.success("Payment method updated");
              }}
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
