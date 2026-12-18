"use client";

import {
  DeltaIndicator,
  relativeChange,
  StatCard,
  type GoodDirection,
  type StatDelta,
} from "@tibeb-ui/data-display";
import { Button, Link, Skeleton } from "@tibeb-ui/ui";
import { cn, formatNumber, formatPercent } from "@tibeb-ui/utils";
import { CircleAlert, Info, TrendingDown, TrendingUp } from "lucide-react";
import { useId, useState, type ComponentProps, type ReactNode } from "react";

type TitleElement = "h2" | "h3" | "h4";

export interface AnalyticsSectionProps extends Omit<ComponentProps<"section">, "title"> {
  title: string;
  /** The heading element, to fit the page outline. Defaults to "h2". */
  titleAs?: TitleElement;
  description?: ReactNode;
  /** Beside the title, such as a "View report" link or a filter. */
  actions?: ReactNode;
}

/**
 * A titled panel for a report table, a ranked list or anything else on an analytics page. It is
 * a region named by its heading, and it responds to its own width (`@container/section`).
 * Charts from `@tibeb-ui/charts` bring their own frame, so they sit beside it as they are.
 */
export function AnalyticsSection({
  title,
  titleAs: Title = "h2",
  description,
  actions,
  className,
  children,
  ...props
}: AnalyticsSectionProps) {
  const titleId = useId();
  return (
    <section
      aria-labelledby={titleId}
      data-slot="analytics-section"
      className={cn(
        "@container/section grid min-w-0 grid-cols-1 content-start gap-4 rounded-xl border bg-surface p-card text-surface-foreground",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="grid min-w-0 gap-1">
          <Title id={titleId} className="text-base font-semibold text-foreground">
            {title}
          </Title>
          {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
      {children}
    </section>
  );
}

export interface AnalyticsMetric {
  id: string;
  label: string;
  /** The figure for the period, or `null` when there is no data. */
  value: number | null;
  /** The figure for the comparison period. Leave it out to show no change. */
  previous?: number | null | undefined;
  /** Formats the figure. Defaults to a plain number in the locale. */
  format?: (value: number) => string;
  /**
   * "relative" shows the change as a percentage (+12.4%). "absolute" shows the difference in
   * the figure's own unit, which suits rates: 2.1% from 2.5% reads "-0.4 pts" with
   * `formatChange`. Defaults to "relative".
   */
  change?: "relative" | "absolute";
  /** Formats an absolute change. Defaults to `format` with a sign. */
  formatChange?: (difference: number) => string;
  /** Which way is good: "down" for costs, churn or response times. Defaults to "up". */
  goodDirection?: GoodDirection;
  /** Values across the period, oldest first, drawn as a sparkline. */
  trend?: number[];
  /** Describes the sparkline for screen readers. */
  trendLabel?: string;
  icon?: ReactNode;
  footer?: ReactNode;
}

export interface MetricGridProps extends Omit<ComponentProps<"section">, "children"> {
  metrics: readonly AnalyticsMetric[];
  /** Text after each change, such as "vs previous period". Leave it out to show no change. */
  comparisonLabel?: string;
  loading?: boolean;
  /** Read in place of a missing figure. */
  noDataLabel?: string;
  locale?: string;
}

// Column counts divide into each other, and short lists use one row (no card sits alone).
const metricColumns: Record<number, string> = {
  1: "",
  2: "@md/metrics:grid-cols-2",
  3: "@2xl/metrics:grid-cols-3",
  4: "@md/metrics:grid-cols-2 @3xl/metrics:grid-cols-4",
  5: "@md/metrics:grid-cols-2 @3xl/metrics:grid-cols-3 @6xl/metrics:grid-cols-5",
  6: "@md/metrics:grid-cols-2 @3xl/metrics:grid-cols-3",
};

function signed(text: string, difference: number): string {
  if (difference > 0) return `+${text}`;
  if (difference < 0) return `-${text}`;
  return text;
}

function metricDelta(
  metric: AnalyticsMetric,
  comparisonLabel: string | undefined,
  locale: string | undefined,
): StatDelta | undefined {
  if (comparisonLabel === undefined || metric.value === null) return undefined;
  if (metric.previous === null || metric.previous === undefined) return undefined;
  const label = comparisonLabel || undefined;
  if (metric.change === "absolute") {
    const difference = metric.value - metric.previous;
    const format =
      metric.formatChange ??
      ((value: number) =>
        signed(
          metric.format
            ? metric.format(Math.abs(value))
            : formatNumber(Math.abs(value), { locale }),
          value,
        ));
    return { value: difference, format, ...(label ? { label } : {}) };
  }
  const value = relativeChange(metric.value, metric.previous);
  if (value === undefined) return undefined;
  return { value, ...(label ? { label } : {}) };
}

/**
 * Headline figures for a period, each with its change from the comparison period. The change
 * is worked out from `value` and `previous`, so a data source only returns the two figures.
 */
export function MetricGrid({
  metrics,
  comparisonLabel,
  loading = false,
  noDataLabel = "No data",
  locale,
  className,
  ...props
}: MetricGridProps) {
  const columns =
    metricColumns[metrics.length] ?? "@md/metrics:grid-cols-2 @3xl/metrics:grid-cols-4";
  return (
    <section
      data-slot="metric-grid"
      className={cn("@container/metrics min-w-0", className)}
      {...props}
    >
      <div className={cn("grid grid-cols-1 gap-4", columns)}>
        {metrics.map((metric) => {
          const delta = loading ? undefined : metricDelta(metric, comparisonLabel, locale);
          const value =
            metric.value === null ? (
              <>
                <span aria-hidden="true">—</span>
                <span className="sr-only">{noDataLabel}</span>
              </>
            ) : metric.format ? (
              metric.format(metric.value)
            ) : (
              formatNumber(metric.value, { locale })
            );
          return (
            <StatCard
              key={metric.id}
              label={metric.label}
              value={value}
              loading={loading}
              {...(delta ? { delta } : {})}
              {...(metric.goodDirection ? { goodDirection: metric.goodDirection } : {})}
              {...(metric.trend ? { trend: metric.trend } : {})}
              {...(metric.trendLabel ? { trendLabel: metric.trendLabel } : {})}
              {...(metric.icon ? { icon: metric.icon } : {})}
              {...(metric.footer ? { footer: metric.footer } : {})}
              {...(locale ? { locale } : {})}
            />
          );
        })}
      </div>
    </section>
  );
}

export interface BreakdownItem {
  /** Defaults to the label. */
  id?: string;
  label: string;
  value: number;
  /** The value in the comparison period, to show the change. */
  previous?: number | null | undefined;
  /** Makes the label a link, such as to a filtered report. */
  href?: string;
  /** Before the label, such as a flag or a logo. Decorative. */
  icon?: ReactNode;
}

export interface BreakdownLabels {
  /** Read after each share: "34% of the total". */
  share: (percent: string) => string;
  showAll: (count: number) => string;
  showFewer: string;
  empty: string;
  loading: string;
}

export const defaultBreakdownLabels: BreakdownLabels = {
  share: (percent) => `${percent} of the total`,
  showAll: (count) => `Show all ${String(count)}`,
  showFewer: "Show fewer",
  empty: "Nothing in this period.",
  loading: "Loading…",
};

export interface BreakdownListProps extends Omit<AnalyticsSectionProps, "children"> {
  items: readonly BreakdownItem[];
  /** Formats each value. Defaults to a plain number in the locale. */
  format?: (value: number) => string;
  /** The whole that shares are worked out from. Defaults to the sum of the items. */
  total?: number;
  /** Show each item's share of the total. Defaults to true. */
  showShare?: boolean;
  /** For changes, when items have `previous`. Defaults to "up". */
  goodDirection?: GoodDirection;
  /** Show only the first items, with a button for the rest. */
  limit?: number;
  loading?: boolean;
  locale?: string;
  labels?: Partial<BreakdownLabels>;
}

/**
 * A ranked list with a bar for each value, such as revenue by city or visits by source. Bars are
 * scaled to the largest value and hidden from screen readers; each row reads its value, share
 * and change as text.
 */
export function BreakdownList({
  items,
  format,
  total: totalProp,
  showShare = true,
  goodDirection = "up",
  limit,
  loading = false,
  locale,
  labels: labelsProp,
  ...props
}: BreakdownListProps) {
  const labels = { ...defaultBreakdownLabels, ...labelsProp };
  const [expanded, setExpanded] = useState(false);
  const total = totalProp ?? items.reduce((sum, item) => sum + item.value, 0);
  const max = Math.max(0, ...items.map((item) => item.value));
  const limited = limit !== undefined && items.length > limit;
  const shown = limited && !expanded ? items.slice(0, limit) : items;
  const formatValue = format ?? ((value: number) => formatNumber(value, { locale }));
  const hasChanges = items.some((item) => relativeChange(item.value, item.previous) !== undefined);

  return (
    <AnalyticsSection aria-busy={loading || undefined} {...props}>
      {loading ? (
        <div className="grid gap-4">
          <p className="sr-only" role="status">
            {labels.loading}
          </p>
          {Array.from({ length: Math.min(limit ?? 5, 5) }, (_, index) => (
            <div key={index} className="grid gap-2">
              <div className="flex justify-between gap-4">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-4 w-16" />
              </div>
              <Skeleton className="h-1.5 w-full" />
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <p className="rounded-lg border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
          {labels.empty}
        </p>
      ) : (
        <div className="grid gap-3">
          <ol className="grid gap-3.5">
            {shown.map((item) => {
              const share = total > 0 ? item.value / total : 0;
              const shareText = formatPercent(share, { locale, maximumFractionDigits: 0 });
              const change = relativeChange(item.value, item.previous);
              const width = max > 0 ? (item.value / max) * 100 : 0;
              return (
                <li key={item.id ?? item.label} className="grid min-w-0 gap-1.5">
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="flex min-w-0 items-center gap-2">
                      {item.icon ? (
                        <span
                          aria-hidden="true"
                          className="shrink-0 text-muted-foreground [&_svg]:size-4"
                        >
                          {item.icon}
                        </span>
                      ) : null}
                      {item.href ? (
                        <Link href={item.href} className="truncate font-medium">
                          {item.label}
                        </Link>
                      ) : (
                        <span className="truncate font-medium">{item.label}</span>
                      )}
                    </span>
                    <span className="shrink-0 font-medium text-foreground tabular-nums">
                      {formatValue(item.value)}
                    </span>
                  </div>
                  {/* Share and change sit in fixed slots, so the bars line up row to row. */}
                  <div className="flex items-center gap-3 text-xs">
                    <span
                      aria-hidden="true"
                      className="h-1.5 min-w-8 flex-1 overflow-hidden rounded-full bg-muted"
                    >
                      <span
                        className="block h-full rounded-full bg-primary"
                        style={{ width: `${String(width > 0 ? Math.max(width, 1) : 0)}%` }}
                      />
                    </span>
                    {showShare ? (
                      <span className="w-9 shrink-0 text-end text-muted-foreground tabular-nums">
                        <span aria-hidden="true">{shareText}</span>
                        <span className="sr-only">{labels.share(shareText)}</span>
                      </span>
                    ) : null}
                    {hasChanges ? (
                      <span className="flex w-16 shrink-0 justify-end">
                        {change === undefined ? null : (
                          <DeltaIndicator
                            size="sm"
                            value={change}
                            goodDirection={goodDirection}
                            {...(locale ? { locale } : {})}
                          />
                        )}
                      </span>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>
          {limited ? (
            <Button
              variant="ghost"
              size="sm"
              className="justify-self-start"
              aria-expanded={expanded}
              onClick={() => setExpanded((open) => !open)}
            >
              {expanded ? labels.showFewer : labels.showAll(items.length)}
            </Button>
          ) : null}
        </div>
      )}
    </AnalyticsSection>
  );
}

export type InsightTone = "positive" | "negative" | "warning" | "neutral";

export interface AnalyticsInsight {
  id: string;
  /** What happened, in a sentence: "Signups rose 18% in Hawassa". */
  title: ReactNode;
  /** Why it matters or what to do next. */
  detail?: ReactNode;
  /** Sets the icon and its color. The title carries the meaning; the icon only supports it. */
  tone?: InsightTone;
  /** A link to the report behind the insight. */
  href?: string;
  /** Text of the link. */
  linkLabel?: string;
}

const insightTones: Record<InsightTone, { icon: ReactNode; className: string }> = {
  positive: {
    icon: <TrendingUp />,
    className: "bg-success-soft text-success-emphasis",
  },
  negative: {
    icon: <TrendingDown />,
    className: "bg-destructive-soft text-destructive-emphasis",
  },
  warning: {
    icon: <CircleAlert />,
    className: "bg-warning-soft text-warning-emphasis",
  },
  neutral: {
    icon: <Info />,
    className: "bg-muted text-muted-foreground",
  },
};

export interface AnalyticsSummaryProps extends Omit<AnalyticsSectionProps, "children"> {
  insights: readonly AnalyticsInsight[];
}

/** A few sentences on what stands out in the period, each with a tone icon and a link. */
export function AnalyticsSummary({ insights, ...props }: AnalyticsSummaryProps) {
  return (
    <AnalyticsSection {...props}>
      <ul className="grid grid-cols-1 gap-x-6 gap-y-4 @2xl/section:grid-cols-2">
        {insights.map((insight) => {
          const tone = insightTones[insight.tone ?? "neutral"];
          return (
            <li key={insight.id} className="flex min-w-0 gap-3">
              <span
                aria-hidden="true"
                className={cn(
                  "grid size-8 shrink-0 place-items-center rounded-lg [&_svg]:size-4",
                  tone.className,
                )}
              >
                {tone.icon}
              </span>
              <div className="grid min-w-0 gap-0.5 text-sm">
                <p className="font-medium text-foreground">{insight.title}</p>
                {insight.detail ? <p className="text-muted-foreground">{insight.detail}</p> : null}
                {insight.href && insight.linkLabel ? (
                  <Link href={insight.href} className="justify-self-start font-medium">
                    {insight.linkLabel}
                  </Link>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </AnalyticsSection>
  );
}
