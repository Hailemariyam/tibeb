import { cn, formatDate, formatRelativeTime, toDate } from "@tibeb-ui/utils";
import { cva } from "class-variance-authority";
import { Check } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

export type TimelineTone = "neutral" | "primary" | "success" | "warning" | "destructive" | "info";

/** For progress timelines such as order tracking: done, happening now, or still to come. */
export type TimelineStatus = "complete" | "current" | "upcoming";

const marker = cva(
  "relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full ring-4 ring-surface [&_svg]:size-3.5",
  {
    variants: {
      tone: {
        neutral: "bg-muted text-muted-foreground",
        primary: "bg-primary-soft text-primary-emphasis",
        success: "bg-success-soft text-success-emphasis",
        warning: "bg-warning-soft text-warning-emphasis",
        destructive: "bg-destructive-soft text-destructive-emphasis",
        info: "bg-info-soft text-info-emphasis",
      },
      status: {
        none: "",
        complete: "",
        current: "outline-2 outline-offset-2 outline-current",
        upcoming: "border border-dashed border-border bg-surface text-muted-foreground",
      },
    },
    defaultVariants: { tone: "neutral", status: "none" },
  },
);

export interface TimelineProps extends ComponentProps<"ol"> {
  /** Newest first or oldest first is up to you; keep one order per timeline. */
  children: ReactNode;
}

/**
 * A list of events in time order: an audit trail, an activity feed or a delivery tracker.
 *
 * @example
 * <Timeline aria-label="Invoice history">
 *   <TimelineItem tone="success" icon={<CheckCircle />} title="Payment received" time={paidAt} />
 *   <TimelineItem icon={<Send />} title="Invoice sent to Selam Coffee Export" time={sentAt} />
 * </Timeline>
 */
export function Timeline({ className, ...props }: TimelineProps) {
  return <ol data-slot="timeline" className={cn("grid", className)} {...props} />;
}

export interface TimelineItemProps extends Omit<ComponentProps<"li">, "title"> {
  title: ReactNode;
  description?: ReactNode;
  /** When it happened. */
  time?: Date | string | number;
  /**
   * "relative" shows "3 hours ago" with the exact time on hover; "absolute" shows the date and
   * time. Pass Intl options for another format. Defaults to "absolute".
   */
  timeFormat?: "relative" | "absolute" | Intl.DateTimeFormatOptions;
  /** The moment relative times count from. Defaults to now. */
  now?: Date | string | number;
  locale?: string;
  tone?: TimelineTone;
  /** An icon in the marker. A status of "complete" shows a check when no icon is given. */
  icon?: ReactNode;
  /** Replaces the marker, for activity feeds that show who acted. */
  avatar?: ReactNode;
  /** Marks progress steps. "current" is announced as the current step. */
  status?: TimelineStatus;
  /** Words read before the title for each status. */
  statusLabels?: Partial<Record<TimelineStatus, string>>;
}

const DEFAULT_STATUS_LABELS: Record<TimelineStatus, string> = {
  complete: "Completed",
  current: "Current",
  upcoming: "Upcoming",
};

const ABSOLUTE: Intl.DateTimeFormatOptions = { dateStyle: "medium", timeStyle: "short" };

export function TimelineItem({
  title,
  description,
  time,
  timeFormat = "absolute",
  now,
  locale,
  tone,
  icon,
  avatar,
  status,
  statusLabels,
  children,
  className,
  ...props
}: TimelineItemProps) {
  const date = time === undefined ? null : toDate(time);
  const exact = date ? formatDate(date, { locale, ...ABSOLUTE }) : "";
  const shown = !date
    ? null
    : timeFormat === "relative"
      ? formatRelativeTime(date, { locale, now })
      : timeFormat === "absolute"
        ? exact
        : formatDate(date, { locale, ...timeFormat });
  const resolvedTone =
    tone ?? (status === "complete" ? "success" : status === "current" ? "primary" : "neutral");
  const markerIcon = icon ?? (status === "complete" ? <Check /> : null);

  return (
    <li
      data-slot="timeline-item"
      data-status={status}
      aria-current={status === "current" ? "step" : undefined}
      className={cn(
        "relative grid grid-cols-[auto_1fr] gap-x-3 pb-6 last:pb-0",
        // The connector from this marker to the next.
        "before:absolute before:start-3.5 before:top-7 before:bottom-0 before:w-px before:-translate-x-1/2 before:bg-border last:before:hidden rtl:before:translate-x-1/2",
        status === "upcoming" &&
          "before:bg-transparent before:border-s before:border-dashed before:border-border",
        className,
      )}
      {...props}
    >
      {avatar ? (
        <span className="relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full ring-4 ring-surface [&>*]:size-7">
          {avatar}
        </span>
      ) : (
        <span
          aria-hidden="true"
          className={marker({ tone: resolvedTone, status: status ?? "none" })}
        >
          {markerIcon ?? <span className="size-2 rounded-full bg-current" />}
        </span>
      )}
      <div className="grid min-w-0 gap-1 pt-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
          <p
            className={cn(
              "text-sm font-medium text-foreground",
              status === "upcoming" && "text-muted-foreground",
            )}
          >
            {status ? (
              <span className="sr-only">
                {(statusLabels?.[status] ?? DEFAULT_STATUS_LABELS[status]) + ": "}
              </span>
            ) : null}
            {title}
          </p>
          {date ? (
            <time
              dateTime={date.toISOString()}
              title={timeFormat === "relative" ? exact : undefined}
              className="text-xs whitespace-nowrap text-muted-foreground tabular-nums"
            >
              {shown}
            </time>
          ) : null}
        </div>
        {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
        {children ? <div className="mt-1">{children}</div> : null}
      </div>
    </li>
  );
}
