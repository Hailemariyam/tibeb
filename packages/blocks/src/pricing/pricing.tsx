"use client";

import { useControllableState } from "@tibeb-ui/hooks";
import { Button, Link } from "@tibeb-ui/ui";
import { cn, formatCurrency, type Locale } from "@tibeb-ui/utils";
import { Check, Minus } from "lucide-react";
import { useId, type ComponentProps, type ReactNode } from "react";
import { Section, SectionHeader, type SectionTone } from "../section/section.js";

export interface BillingPeriod {
  /** Matches the keys of each plan's `prices`, such as "monthly". */
  id: string;
  label: string;
  /** After the price, such as "/ month". */
  suffix: string;
  /** A short note beside the label, such as "Save 20%". */
  note?: string;
}

export type PricingPlanAction =
  | { label: string; href: string; onSelect?: never }
  | { label: string; onSelect: (plan: PricingPlan, period: string) => void; href?: never };

export interface PricingPlanFeature {
  label: ReactNode;
  /** Defaults to true. Excluded features show crossed out, to compare with other plans. */
  included?: boolean;
}

export interface PricingPlan {
  id: string;
  name: string;
  description?: ReactNode;
  /**
   * The price per billing period, by period id. `0` shows "Free"; `null` or a missing period
   * shows `customPrice`, for plans priced by quote.
   */
  prices: Readonly<Record<string, number | null>>;
  /** Shown when the plan has no price for the period, such as "Let's talk". */
  customPrice?: ReactNode;
  /** A line under the price, such as "per user, billed yearly". */
  priceNote?: ReactNode;
  features?: readonly (ReactNode | PricingPlanFeature)[];
  /** A short line above the features, such as "Everything in Starter, plus:". */
  featuresTitle?: ReactNode;
  /** Draw attention to this plan with a border and a badge. */
  highlighted?: boolean;
  /** The highlighted plan's badge, such as "Most popular". */
  badge?: ReactNode;
  action: PricingPlanAction;
}

export interface PricingLabels {
  period: string;
  free: string;
  included: string;
  notIncluded: string;
}

export const defaultPricingLabels: PricingLabels = {
  period: "Billing period",
  free: "Free",
  included: "Included",
  notIncluded: "Not included",
};

export interface PricingSectionProps extends Omit<ComponentProps<"section">, "title"> {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  plans: readonly PricingPlan[];
  /** The periods people can switch between. With one period, no switch is shown. */
  periods?: readonly BillingPeriod[];
  period?: string;
  defaultPeriod?: string;
  onPeriodChange?: (period: string) => void;
  /** An ISO 4217 code, such as "ETB" or "USD". */
  currency: string;
  locale?: Locale;
  /** Below the plans, such as tax notes or a link to compare every feature. */
  footer?: ReactNode;
  tone?: SectionTone;
  labels?: Partial<PricingLabels>;
}

export const defaultBillingPeriods: readonly BillingPeriod[] = [
  { id: "monthly", label: "Monthly", suffix: "/ month" },
  { id: "yearly", label: "Yearly", suffix: "/ month, billed yearly" },
];

/** Plans side by side, with a switch between billing periods. */
export function PricingSection({
  eyebrow,
  title,
  description,
  plans,
  periods = defaultBillingPeriods,
  period: periodProp,
  defaultPeriod,
  onPeriodChange,
  currency,
  locale,
  footer,
  tone,
  labels: labelsProp,
  ...props
}: PricingSectionProps) {
  const labels = { ...defaultPricingLabels, ...labelsProp };
  const titleId = useId();
  const [period, setPeriod] = useControllableState({
    value: periodProp,
    defaultValue: defaultPeriod ?? periods[0]?.id ?? "",
    onChange: onPeriodChange,
  });
  const current = periods.find((entry) => entry.id === period) ?? periods[0];
  const columns =
    plans.length >= 4
      ? "@3xl/section:grid-cols-2 @6xl/section:grid-cols-4"
      : plans.length === 3
        ? "@3xl/section:grid-cols-3"
        : "@3xl/section:grid-cols-2";

  return (
    <Section
      aria-labelledby={titleId}
      data-slot="pricing-section"
      tone={tone}
      width="wide"
      {...props}
    >
      <div className="grid gap-10 @3xl/section:gap-14">
        <SectionHeader
          eyebrow={eyebrow}
          title={title}
          description={description}
          titleId={titleId}
        />
        {periods.length > 1 ? (
          <PeriodSwitch
            periods={periods}
            value={period}
            onChange={setPeriod}
            legend={labels.period}
          />
        ) : null}
        <ul className={cn("mx-auto grid w-full grid-cols-1 items-stretch gap-6", columns)}>
          {plans.map((plan) => (
            <li key={plan.id} className="flex">
              <PricingCard
                plan={plan}
                period={period}
                suffix={current?.suffix}
                currency={currency}
                locale={locale}
                labels={labels}
              />
            </li>
          ))}
        </ul>
        {footer ? (
          <div className="text-center text-sm text-muted-foreground in-data-[tone=primary]:text-primary-foreground">
            {footer}
          </div>
        ) : null}
      </div>
    </Section>
  );
}

function PeriodSwitch({
  periods,
  value,
  onChange,
  legend,
}: {
  periods: readonly BillingPeriod[];
  value: string;
  onChange: (value: string) => void;
  legend: string;
}) {
  const name = useId();
  return (
    <fieldset className="mx-auto flex flex-wrap justify-center gap-1 rounded-full border bg-surface p-1 text-surface-foreground shadow-xs">
      <legend className="sr-only">{legend}</legend>
      {periods.map((entry) => (
        <label
          key={entry.id}
          className="group relative flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors select-none hover:text-foreground has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
        >
          <input
            type="radio"
            name={name}
            value={entry.id}
            checked={value === entry.id}
            onChange={() => onChange(entry.id)}
            className="sr-only"
          />
          {entry.label}
          {entry.note ? (
            <span className="rounded-full bg-success-soft px-2 py-0.5 text-xs font-semibold text-success-emphasis group-has-checked:bg-primary-foreground group-has-checked:text-primary">
              {entry.note}
            </span>
          ) : null}
        </label>
      ))}
    </fieldset>
  );
}

function isFeatureObject(feature: ReactNode | PricingPlanFeature): feature is PricingPlanFeature {
  return typeof feature === "object" && feature !== null && "label" in feature;
}

export interface PricingCardProps {
  plan: PricingPlan;
  period: string;
  suffix?: string | undefined;
  currency: string;
  locale?: Locale | undefined;
  labels?: Partial<PricingLabels>;
  className?: string;
}

/** One plan: name, price, the next step and what it includes. Used by `PricingSection`. */
export function PricingCard({
  plan,
  period,
  suffix,
  currency,
  locale,
  labels: labelsProp,
  className,
}: PricingCardProps) {
  const labels = { ...defaultPricingLabels, ...labelsProp };
  const nameId = useId();
  const price = plan.prices[period];
  const priceText =
    price === null || price === undefined
      ? null
      : price === 0
        ? labels.free
        : formatCurrency(price, currency, {
            maximumFractionDigits: Number.isInteger(price) ? 0 : 2,
            ...(locale ? { locale } : {}),
          });
  const action = plan.action;

  return (
    <article
      aria-labelledby={nameId}
      data-slot="pricing-card"
      data-highlighted={plan.highlighted || undefined}
      className={cn(
        "relative flex w-full flex-col gap-6 rounded-2xl border bg-surface p-6 text-surface-foreground shadow-xs @lg/section:p-8",
        plan.highlighted && "border-primary shadow-lg ring-1 ring-primary",
        className,
      )}
    >
      <div className="grid gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 id={nameId} className="font-heading text-lg font-semibold">
            {plan.name}
          </h3>
          {plan.highlighted && plan.badge ? (
            <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-primary-foreground">
              {plan.badge}
            </span>
          ) : null}
        </div>
        {plan.description ? (
          <p className="text-sm text-pretty text-muted-foreground">{plan.description}</p>
        ) : null}
      </div>
      <div className="grid gap-1">
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span className="font-heading text-3xl font-semibold tracking-tight tabular-nums @5xl/section:text-4xl">
            {priceText ?? plan.customPrice}
          </span>
          {priceText !== null && price !== 0 && suffix ? (
            <span className="text-sm text-muted-foreground">{suffix}</span>
          ) : null}
        </p>
        {plan.priceNote ? <p className="text-sm text-muted-foreground">{plan.priceNote}</p> : null}
      </div>
      {action.href !== undefined ? (
        <Button asChild size="lg" fullWidth variant={plan.highlighted ? "primary" : "outline"}>
          <Link unstyled href={action.href} aria-describedby={nameId}>
            {action.label}
          </Link>
        </Button>
      ) : (
        <Button
          size="lg"
          fullWidth
          variant={plan.highlighted ? "primary" : "outline"}
          aria-describedby={nameId}
          onClick={() => action.onSelect(plan, period)}
        >
          {action.label}
        </Button>
      )}
      {plan.features && plan.features.length > 0 ? (
        <div className="grid gap-3 border-t pt-6">
          {plan.featuresTitle ? <p className="text-sm font-medium">{plan.featuresTitle}</p> : null}
          <ul className="grid gap-2.5 text-sm">
            {plan.features.map((feature, index) => {
              const item = isFeatureObject(feature) ? feature : { label: feature };
              const included = item.included !== false;
              return (
                <li
                  key={index}
                  className={cn("flex gap-2.5", !included && "text-muted-foreground")}
                >
                  {included ? (
                    <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
                  ) : (
                    <Minus aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                  )}
                  <span>
                    <span className="sr-only">
                      {included ? labels.included : labels.notIncluded}:{" "}
                    </span>
                    {item.label}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </article>
  );
}
