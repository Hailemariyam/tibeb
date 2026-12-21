"use client";

import { Button, Heading, Skeleton, type HeadingLevel } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { CircleAlert, Inbox, RotateCw } from "lucide-react";
import { useId, type ComponentProps, type ReactNode } from "react";

export type WidgetStatus = "ready" | "loading" | "error" | "empty";

export interface DashboardWidgetLabels {
  loading: (title: string) => string;
  error: string;
  retry: string;
  empty: string;
}

const defaultLabels: DashboardWidgetLabels = {
  loading: (title) => `Loading ${title}…`,
  error: "This widget couldn't load.",
  retry: "Try again",
  empty: "Nothing to show yet.",
};

export interface DashboardWidgetProps extends Omit<ComponentProps<"section">, "title"> {
  title: string;
  description?: ReactNode;
  /** Controls in the header, such as a period select or a menu. */
  actions?: ReactNode;
  /** Defaults to `"ready"`. */
  status?: WidgetStatus;
  /** What went wrong, shown in the error state. */
  error?: ReactNode;
  /** Adds a "Try again" button to the error state. */
  onRetry?: () => void;
  /** Shown in the empty state. */
  empty?: ReactNode;
  footer?: ReactNode;
  /** The heading level in the page outline. Defaults to 2, under the page's `<h1>`. */
  headingLevel?: HeadingLevel;
  labels?: Partial<DashboardWidgetLabels>;
}

/**
 * A titled dashboard panel with loading, error and empty states. It is a named region, so
 * screen reader users can move between widgets, and it reports `aria-busy` while loading.
 */
export function DashboardWidget({
  title,
  description,
  actions,
  status = "ready",
  error,
  onRetry,
  empty,
  footer,
  headingLevel = 2,
  labels: labelsProp,
  className,
  children,
  ...props
}: DashboardWidgetProps) {
  const labels = { ...defaultLabels, ...labelsProp };
  const titleId = useId();

  let body: ReactNode;
  if (status === "loading") {
    body = (
      <div className="grid gap-3">
        <span className="sr-only">{labels.loading(title)}</span>
        <Skeleton className="h-8 w-1/3" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  } else if (status === "error") {
    body = (
      <div role="alert" className="grid justify-items-center gap-3 py-6 text-center text-sm">
        <span
          aria-hidden="true"
          className="grid size-10 place-items-center rounded-full bg-destructive-soft text-destructive-emphasis"
        >
          <CircleAlert className="size-5" />
        </span>
        <p className="text-foreground">{error ?? labels.error}</p>
        {onRetry ? (
          <Button variant="outline" size="sm" startIcon={<RotateCw />} onClick={onRetry}>
            {labels.retry}
          </Button>
        ) : null}
      </div>
    );
  } else if (status === "empty") {
    body = (
      <div className="grid justify-items-center gap-2 py-6 text-center text-sm text-muted-foreground">
        <span aria-hidden="true" className="grid size-10 place-items-center rounded-full bg-muted">
          <Inbox className="size-5" />
        </span>
        {empty ?? labels.empty}
      </div>
    );
  } else {
    body = children;
  }

  return (
    <section
      data-slot="dashboard-widget"
      data-status={status}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      className={cn(
        "flex h-full min-w-0 flex-col rounded-xl border bg-surface text-surface-foreground shadow-sm backdrop-surface",
        className,
      )}
      {...props}
    >
      <div className="flex items-start justify-between gap-3 px-card pt-card">
        <div className="grid min-w-0 gap-0.5">
          <Heading id={titleId} level={headingLevel} size="xs" className="truncate">
            {title}
          </Heading>
          {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
        </div>
        {actions ? <div className="flex shrink-0 items-center gap-1">{actions}</div> : null}
      </div>
      <div className="min-w-0 flex-1 p-card">{body}</div>
      {footer ? <div className="border-t px-card py-3 text-sm">{footer}</div> : null}
    </section>
  );
}
