"use client";

import { Badge, Button, Link, Progress } from "@tibeb-ui/ui";
import { cn, formatNumber } from "@tibeb-ui/utils";
import { Check, CreditCard, Download, Landmark, Smartphone } from "lucide-react";
import { useId, type ReactNode } from "react";
import { formatDate, type DateInput } from "../website/shared.js";
import { SettingsCard } from "./settings-blocks.js";

export type PlanStatus = "active" | "trialing" | "past_due" | "canceled";

export interface BillingPlan {
  name: string;
  /** Already formatted: "ETB 1,450". */
  price: string;
  /** "per month", "per year". */
  interval?: string;
  status?: PlanStatus;
  /** When it renews, the trial ends, or access ends after canceling. */
  periodEnd?: DateInput;
  /** What the plan includes, in short lines. */
  features?: readonly string[];
}

export interface PlanCardLabels {
  title: string;
  status: Record<PlanStatus, string>;
  periodEnd: Record<PlanStatus, (date: string) => string>;
  includes: string;
}

export const defaultPlanCardLabels: PlanCardLabels = {
  title: "Plan",
  status: { active: "Active", trialing: "Trial", past_due: "Payment due", canceled: "Canceled" },
  periodEnd: {
    active: (date) => `Renews on ${date}`,
    trialing: (date) => `Trial ends on ${date}`,
    past_due: (date) => `Payment was due on ${date}`,
    canceled: (date) => `Access ends on ${date}`,
  },
  includes: "Includes",
};

const statusTones = {
  active: "success",
  trialing: "info",
  past_due: "warning",
  canceled: "neutral",
} as const;

export interface PlanCardProps {
  plan: BillingPlan;
  /** Buttons such as "Change plan" and "Cancel plan". */
  actions?: ReactNode;
  locale?: string;
  labels?: Partial<PlanCardLabels>;
  className?: string;
}

/** The current plan: name, price, status and renewal, what it includes, and plan actions. */
export function PlanCard({ plan, actions, locale, labels: labelsProp, className }: PlanCardProps) {
  const labels = { ...defaultPlanCardLabels, ...labelsProp };
  const status = plan.status ?? "active";
  return (
    <SettingsCard
      title={labels.title}
      {...(className ? { className } : {})}
      actions={<Badge tone={statusTones[status]}>{labels.status[status]}</Badge>}
      {...(actions ? { footer: actions } : {})}
    >
      <div className="grid gap-4 @lg/card:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div className="grid content-start gap-1">
          <p className="font-heading text-2xl font-semibold tracking-tight text-foreground">
            {plan.name}
          </p>
          <p className="text-sm">
            <span className="text-lg font-semibold text-foreground tabular-nums">{plan.price}</span>
            {plan.interval ? <span className="text-muted-foreground"> {plan.interval}</span> : null}
          </p>
          {plan.periodEnd ? (
            <p className="text-sm text-muted-foreground">
              {labels.periodEnd[status](formatDate(plan.periodEnd, locale))}
            </p>
          ) : null}
        </div>
        {plan.features && plan.features.length > 0 ? (
          <div className="grid content-start gap-2 text-sm">
            <p className="font-medium text-foreground">{labels.includes}</p>
            <ul className="grid gap-1.5">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2 text-muted-foreground">
                  <Check
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-success-emphasis"
                  />
                  {feature}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </SettingsCard>
  );
}

export interface UsageItem {
  id: string;
  label: string;
  used: number;
  /** Leave it out for unlimited. */
  limit?: number;
  /** Formats amounts, such as storage sizes. Defaults to a plain number. */
  format?: (value: number) => string;
}

export interface UsageListLabels {
  title: string;
  description?: string;
  of: (used: string, limit: string) => string;
  unlimited: (used: string) => string;
  nearLimit: string;
  atLimit: string;
}

export const defaultUsageListLabels: UsageListLabels = {
  title: "Usage this period",
  of: (used, limit) => `${used} of ${limit}`,
  unlimited: (used) => `${used} used · no limit`,
  nearLimit: "Almost at the limit",
  atLimit: "Limit reached",
};

export interface UsageListProps {
  items: readonly UsageItem[];
  /** Under the list, such as an "Upgrade" link. */
  footer?: ReactNode;
  locale?: string;
  labels?: Partial<UsageListLabels>;
  className?: string;
}

/** How much of each plan limit is used, with a bar that turns amber near the limit. */
export function UsageList({
  items,
  footer,
  locale,
  labels: labelsProp,
  className,
}: UsageListProps) {
  const labels = { ...defaultUsageListLabels, ...labelsProp };
  return (
    <SettingsCard
      title={labels.title}
      {...(labels.description ? { description: labels.description } : {})}
      {...(footer ? { footer } : {})}
      {...(className ? { className } : {})}
    >
      <ul className="grid gap-5 @xl/card:grid-cols-2">
        {items.map((item) => (
          <UsageRow key={item.id} item={item} locale={locale} labels={labels} />
        ))}
      </ul>
    </SettingsCard>
  );
}

function UsageRow({
  item,
  locale,
  labels,
}: {
  item: UsageItem;
  locale: string | undefined;
  labels: UsageListLabels;
}) {
  const labelId = useId();
  const format = item.format ?? ((value: number) => formatNumber(value, { locale }));
  const share = item.limit ? item.used / item.limit : 0;
  const state = !item.limit ? "ok" : share >= 1 ? "full" : share >= 0.8 ? "near" : "ok";
  return (
    <li className="grid gap-2 text-sm">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <span id={labelId} className="font-medium text-foreground">
          {item.label}
        </span>
        <span className="text-muted-foreground tabular-nums">
          {item.limit
            ? labels.of(format(item.used), format(item.limit))
            : labels.unlimited(format(item.used))}
        </span>
      </div>
      {item.limit ? (
        <Progress
          aria-labelledby={labelId}
          // One decimal, so 412 of 500 reads 82.4 rather than 82.39999999999999.
          value={Math.min(Math.round(share * 1000) / 10, 100)}
          tone={state === "full" ? "destructive" : state === "near" ? "warning" : "primary"}
        />
      ) : null}
      {state === "ok" ? null : (
        <p
          className={cn(
            "text-xs font-medium",
            state === "full" ? "text-destructive-emphasis" : "text-warning-emphasis",
          )}
        >
          {state === "full" ? labels.atLimit : labels.nearLimit}
        </p>
      )}
    </li>
  );
}

export interface PaymentMethod {
  kind: "card" | "mobile" | "bank";
  /** "Visa ending in 4242", "telebirr · 09•• ••• 412". */
  label: string;
  /** "Expires 08/2028". */
  detail?: string;
}

export interface PaymentMethodCardLabels {
  title: string;
  none: string;
  update: string;
  add: string;
}

export const defaultPaymentMethodCardLabels: PaymentMethodCardLabels = {
  title: "Payment method",
  none: "No payment method yet. Add one before your trial ends to keep your account.",
  update: "Update",
  add: "Add payment method",
};

const methodIcons = { card: CreditCard, mobile: Smartphone, bank: Landmark } as const;

export interface PaymentMethodCardProps {
  method: PaymentMethod | null;
  /** Opens your payment form or provider. */
  onUpdate: () => void;
  labels?: Partial<PaymentMethodCardLabels>;
  className?: string;
}

/** How the account pays, with a button to change it. */
export function PaymentMethodCard({
  method,
  onUpdate,
  labels: labelsProp,
  className,
}: PaymentMethodCardProps) {
  const labels = { ...defaultPaymentMethodCardLabels, ...labelsProp };
  const Icon = method ? methodIcons[method.kind] : CreditCard;
  return (
    <SettingsCard
      title={labels.title}
      {...(className ? { className } : {})}
      actions={
        <Button variant="outline" size="sm" onClick={onUpdate}>
          {method ? labels.update : labels.add}
        </Button>
      }
    >
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="grid size-10 shrink-0 place-items-center rounded-lg border bg-muted text-muted-foreground [&_svg]:size-5"
        >
          <Icon />
        </span>
        {method ? (
          <div className="grid min-w-0 gap-0.5 text-sm">
            <p className="font-medium text-foreground">{method.label}</p>
            {method.detail ? <p className="text-muted-foreground">{method.detail}</p> : null}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">{labels.none}</p>
        )}
      </div>
    </SettingsCard>
  );
}

export type InvoiceStatus = "paid" | "open" | "failed" | "void";

export interface BillingInvoice {
  id: string;
  /** "KZ-2026-0112". */
  number: string;
  date: DateInput;
  /** Already formatted. */
  amount: string;
  status: InvoiceStatus;
  /** Where the PDF downloads from. */
  href?: string;
}

export interface InvoiceHistoryLabels {
  title: string;
  number: string;
  date: string;
  amount: string;
  status: string;
  statuses: Record<InvoiceStatus, string>;
  download: (number: string) => string;
  downloadShort: string;
  empty: string;
}

export const defaultInvoiceHistoryLabels: InvoiceHistoryLabels = {
  title: "Invoices",
  number: "Invoice",
  date: "Date",
  amount: "Amount",
  status: "Status",
  statuses: { paid: "Paid", open: "Due", failed: "Failed", void: "Void" },
  // Starts with the visible "PDF", so voice control users can say what they see.
  download: (number) => `PDF of ${number}`,
  downloadShort: "PDF",
  empty: "No invoices yet. The first arrives at the end of your first billing period.",
};

const invoiceTones = {
  paid: "success",
  open: "warning",
  failed: "destructive",
  void: "neutral",
} as const;

export interface InvoiceHistoryProps {
  invoices: readonly BillingInvoice[];
  locale?: string;
  labels?: Partial<InvoiceHistoryLabels>;
  className?: string;
}

/** Past invoices with their status and a PDF download. */
export function InvoiceHistory({
  invoices,
  locale,
  labels: labelsProp,
  className,
}: InvoiceHistoryProps) {
  const labels = { ...defaultInvoiceHistoryLabels, ...labelsProp };
  return (
    <SettingsCard title={labels.title} {...(className ? { className } : {})}>
      {invoices.length === 0 ? (
        <p className="text-sm text-muted-foreground">{labels.empty}</p>
      ) : (
        // A table on wide cards; on narrow ones each invoice is two short lines, so nothing
        // scrolls sideways. A scroll box must be positioned, so the sr-only caption stays clipped.
        <div className="@container/invoices relative overflow-x-auto rounded-lg border">
          <table className="block w-full border-collapse text-sm @md/invoices:table">
            <caption className="sr-only">{labels.title}</caption>
            <thead className="hidden bg-muted text-muted-foreground @md/invoices:table-header-group">
              <tr>
                <th scope="col" className="px-3 py-2.5 first:ps-4 last:pe-4 text-start font-medium">
                  {labels.number}
                </th>
                <th scope="col" className="px-3 py-2.5 first:ps-4 last:pe-4 text-start font-medium">
                  {labels.date}
                </th>
                <th scope="col" className="px-3 py-2.5 first:ps-4 last:pe-4 text-end font-medium">
                  {labels.amount}
                </th>
                <th scope="col" className="px-3 py-2.5 first:ps-4 last:pe-4 text-start font-medium">
                  {labels.status}
                </th>
                <th scope="col" className="px-3 py-2.5 first:ps-4 last:pe-4 text-end font-medium">
                  <span className="sr-only">{labels.downloadShort}</span>
                </th>
              </tr>
            </thead>
            <tbody className="block @md/invoices:table-row-group">
              {invoices.map((invoice) => (
                <tr
                  key={invoice.id}
                  className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-4 gap-y-1 border-t px-4 py-3 first:border-t-0 @md/invoices:table-row @md/invoices:first:border-t"
                >
                  <th
                    scope="row"
                    className="col-start-1 row-start-1 text-start font-medium whitespace-nowrap @md/invoices:table-cell @md/invoices:py-2.5 @md/invoices:ps-4 @md/invoices:pe-3"
                  >
                    {invoice.number}
                  </th>
                  <td className="col-start-1 row-start-2 text-muted-foreground @md/invoices:table-cell @md/invoices:px-3 @md/invoices:py-2.5">
                    {formatDate(invoice.date, locale)}
                  </td>
                  <td className="col-start-2 row-start-1 text-end tabular-nums @md/invoices:table-cell @md/invoices:px-3 @md/invoices:py-2.5">
                    {invoice.amount}
                  </td>
                  <td className="col-start-2 row-start-2 justify-self-end @md/invoices:table-cell @md/invoices:px-3 @md/invoices:py-2.5">
                    <Badge tone={invoiceTones[invoice.status]}>
                      {labels.statuses[invoice.status]}
                    </Badge>
                  </td>
                  <td className="col-start-3 row-span-2 row-start-1 text-end @md/invoices:table-cell @md/invoices:py-2.5 @md/invoices:ps-3 @md/invoices:pe-4">
                    {invoice.href ? (
                      <Link
                        href={invoice.href}
                        aria-label={labels.download(invoice.number)}
                        className="inline-flex items-center justify-center gap-1.5 font-medium @max-md/invoices:size-8"
                      >
                        <Download aria-hidden="true" className="size-4" />
                        <span className="@max-md/invoices:hidden">{labels.downloadShort}</span>
                      </Link>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </SettingsCard>
  );
}
