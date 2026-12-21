import { Skeleton } from "@tibeb-ui/ui";
import { cn, formatPercent } from "@tibeb-ui/utils";
import { Minus, TrendingDown, TrendingUp } from "lucide-react";
import { useId, type ComponentProps, type ReactNode } from "react";

/** Which way of change is good: "up" for revenue, "down" for costs, "neutral" for neither. */
export type GoodDirection = "up" | "down" | "neutral";

/**
 * The change from `previous` to `current` as a fraction (0.124 for +12.4%), or `undefined` when
 * there is nothing to compare with: no previous value, or a previous value of zero.
 */
export function relativeChange(current: number, previous: number | null | undefined) {
  if (previous === null || previous === undefined || previous === 0) return undefined;
  if (!Number.isFinite(current) || !Number.isFinite(previous)) return undefined;
  return (current - previous) / Math.abs(previous);
}

export interface DeltaIndicatorProps extends Omit<ComponentProps<"span">, "children"> {
  /** The change as a fraction: 0.124 for +12.4%. */
  value: number;
  /** Which way is good. Defaults to "up". */
  goodDirection?: GoodDirection;
  /** What it is compared with, after the figure: "vs last month". */
  label?: ReactNode;
  /** Shows the change another way, such as "+3 pts". Defaults to a signed percentage. */
  format?: (value: number) => string;
  /** "sm" for tables and lists. Defaults to "md". */
  size?: "sm" | "md";
  locale?: string;
}

/**
 * A change with an arrow and a sign, green when it is good and red when it is bad. The arrow
 * and sign carry the direction, so it never rests on color alone. Use it in tables and lists;
 * `StatCard` shows one under its figure.
 */
export function DeltaIndicator({
  value,
  goodDirection = "up",
  label,
  format,
  size = "md",
  locale,
  className,
  ...props
}: DeltaIndicatorProps) {
  const direction = value === 0 ? "flat" : value > 0 ? "up" : "down";
  const verdict =
    direction === "flat" || goodDirection === "neutral"
      ? "neutral"
      : direction === goodDirection
        ? "good"
        : "bad";
  const Icon = direction === "up" ? TrendingUp : direction === "down" ? TrendingDown : Minus;
  return (
    <span
      data-slot="delta-indicator"
      className={cn(
        "inline-flex flex-wrap items-center gap-x-1.5",
        size === "sm" ? "text-xs" : "text-sm",
        className,
      )}
      {...props}
    >
      <span
        data-verdict={verdict}
        className={cn(
          "inline-flex items-center gap-1 font-medium tabular-nums",
          verdict === "good" && "text-success-emphasis",
          verdict === "bad" && "text-destructive-emphasis",
          verdict === "neutral" && "text-muted-foreground",
        )}
      >
        <Icon aria-hidden="true" className={size === "sm" ? "size-3.5" : "size-4"} />
        {format
          ? format(value)
          : formatPercent(value, { locale, signDisplay: "exceptZero", maximumFractionDigits: 1 })}
      </span>
      {label ? <span className="text-muted-foreground">{label}</span> : null}
    </span>
  );
}

export interface StatDelta {
  /** The change as a fraction: 0.124 for +12.4%. */
  value: number;
  /** What it is compared with, e.g. "vs last month". */
  label?: string;
  /** Shows the change another way, such as "+0.4 pts" for a rate. Defaults to a percentage. */
  format?: (value: number) => string;
}

export interface StatCardProps extends Omit<ComponentProps<"div">, "children"> {
  /** What is measured, in sentence case: "Loan disbursements". */
  label: string;
  /** The figure, already formatted: "ETB 4.2M", "1,284". */
  value: ReactNode;
  delta?: StatDelta;
  /**
   * Which way is good: "up" for revenue, "down" for costs or late payments. "neutral" leaves the
   * change uncolored. Defaults to "up".
   */
  goodDirection?: GoodDirection;
  /** Recent values, oldest first, drawn as a sparkline. About 12 points reads well. */
  trend?: number[];
  /** Describes the sparkline for screen readers: "Daily disbursements, last 12 weeks". */
  trendLabel?: string;
  icon?: ReactNode;
  footer?: ReactNode;
  loading?: boolean;
  locale?: string;
}

function Sparkline({ values }: { values: number[] }) {
  const width = 96;
  const height = 32;
  const pad = 3;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const points = values.map((value, index) => {
    const x = pad + (index / Math.max(1, values.length - 1)) * (width - pad * 2);
    const y = pad + (1 - (value - min) / span) * (height - pad * 2);
    return [x, y] as const;
  });
  const last = points[points.length - 1];
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      className="shrink-0 overflow-visible"
    >
      <polyline
        points={points.map(([x, y]) => `${x},${y}`).join(" ")}
        fill="none"
        stroke="var(--tb-muted-foreground)"
        strokeOpacity={0.6}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {last ? (
        <circle
          cx={last[0]}
          cy={last[1]}
          r={3}
          fill="var(--tb-primary)"
          stroke="var(--tb-surface)"
          strokeWidth={1.5}
        />
      ) : null}
    </svg>
  );
}

/**
 * A single headline figure with its change and recent trend. Put several in a row for a KPI
 * strip. The change is colored by whether it is good, and always carries an arrow and a sign.
 *
 * @example
 * <StatCard
 *   label="Loan disbursements"
 *   value={formatCurrency(4_215_000, "ETB", { notation: "compact" })}
 *   delta={{ value: 0.124, label: "vs last month" }}
 *   trend={weekly}
 * />
 */
export function StatCard({
  label,
  value,
  delta,
  goodDirection = "up",
  trend,
  trendLabel,
  icon,
  footer,
  loading = false,
  locale,
  className,
  ...props
}: StatCardProps) {
  const labelId = useId();

  return (
    <div
      role="group"
      aria-labelledby={labelId}
      aria-busy={loading || undefined}
      data-slot="stat-card"
      className={cn(
        "@container/stat-card grid min-w-0 content-start gap-3 rounded-xl border bg-surface p-card text-surface-foreground shadow-xs backdrop-surface",
        className,
      )}
      {...props}
    >
      <div className="flex items-center justify-between gap-3">
        <p id={labelId} className="min-w-0 text-sm font-medium text-muted-foreground">
          {label}
        </p>
        {icon ? (
          <span aria-hidden="true" className="text-muted-foreground [&_svg]:size-4">
            {icon}
          </span>
        ) : null}
      </div>
      {loading ? (
        <div className="grid gap-2">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-4 w-40" />
        </div>
      ) : (
        // The sparkline sits under the figure in a narrow card and beside it in a wider one.
        <div className="grid gap-3 @xs/stat-card:flex @xs/stat-card:items-end @xs/stat-card:justify-between @xs/stat-card:gap-4">
          <div className="grid min-w-0 gap-1">
            {/* The figure steps down a size in narrow cards, such as four in a row. */}
            <p className="text-2xl leading-none font-semibold tracking-tight text-foreground tabular-nums @3xs/stat-card:text-3xl">
              {value}
            </p>
            {delta ? (
              <p className="flex">
                <DeltaIndicator
                  value={delta.value}
                  goodDirection={goodDirection}
                  label={delta.label}
                  {...(delta.format ? { format: delta.format } : {})}
                  locale={locale}
                />
              </p>
            ) : null}
          </div>
          {trend && trend.length > 1 ? (
            <>
              <Sparkline values={trend} />
              {trendLabel ? <span className="sr-only">{trendLabel}</span> : null}
            </>
          ) : null}
        </div>
      )}
      {footer ? <div className="border-t pt-3 text-xs text-muted-foreground">{footer}</div> : null}
    </div>
  );
}
