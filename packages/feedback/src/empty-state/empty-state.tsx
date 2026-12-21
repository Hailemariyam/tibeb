import { cn } from "@tibeb-ui/utils";
import type { ComponentProps, ReactNode } from "react";

export interface EmptyStateProps extends Omit<ComponentProps<"div">, "title"> {
  /** A decorative icon above the title. */
  icon?: ReactNode;
  title: ReactNode;
  /** Why it's empty and what to do about it. */
  description?: ReactNode;
  /** Next steps: create the first item, clear the filters, try again. */
  actions?: ReactNode;
  /** The title's heading level, to fit the page outline. Defaults to 2. */
  level?: 2 | 3 | 4;
  /** `dashed` draws a dashed outline, for an empty area people are meant to fill. */
  variant?: "plain" | "dashed";
  size?: "sm" | "md";
}

/**
 * What to show when there is nothing to show: no results for a search, an empty inbox, a list
 * before its first item. Say why it's empty and offer the next step.
 */
export function EmptyState({
  icon,
  title,
  description,
  actions,
  level = 2,
  variant = "plain",
  size = "md",
  className,
  ...props
}: EmptyStateProps) {
  const Title = `h${level}` as const;
  return (
    <div
      data-slot="empty-state"
      className={cn(
        "grid w-full justify-items-center gap-4 rounded-xl text-center",
        size === "md" ? "px-6 py-12" : "px-4 py-8",
        variant === "dashed" && "border border-dashed",
        className,
      )}
      {...props}
    >
      {icon ? (
        <div
          data-slot="empty-state-icon"
          aria-hidden="true"
          className={cn(
            "grid place-items-center rounded-lg bg-muted text-foreground [&_svg]:shrink-0",
            size === "md" ? "size-12 [&_svg]:size-6" : "size-10 [&_svg]:size-5",
          )}
        >
          {icon}
        </div>
      ) : null}
      <div className="grid max-w-md gap-1.5">
        <Title
          data-slot="empty-state-title"
          className={cn(
            "font-heading font-semibold text-balance text-foreground",
            size === "md" ? "text-lg" : "text-base",
          )}
        >
          {title}
        </Title>
        {description ? (
          <div
            data-slot="empty-state-description"
            className="text-sm text-pretty text-muted-foreground"
          >
            {description}
          </div>
        ) : null}
      </div>
      {actions ? (
        <div data-slot="empty-state-actions" className="flex flex-wrap justify-center gap-2">
          {actions}
        </div>
      ) : null}
    </div>
  );
}
