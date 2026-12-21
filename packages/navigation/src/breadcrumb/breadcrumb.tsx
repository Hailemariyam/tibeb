import type { AsChildProps } from "@tibeb-ui/core";
import { cn } from "@tibeb-ui/utils";
import { ChevronRight, Ellipsis } from "lucide-react";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";

/**
 * Shows where the current page sits in the site hierarchy. Renders a `<nav>` landmark named
 * "Breadcrumb"; pass `aria-label` to translate it.
 */
export function Breadcrumb({
  "aria-label": ariaLabel = "Breadcrumb",
  ...props
}: ComponentProps<"nav">) {
  return <nav data-slot="breadcrumb" aria-label={ariaLabel} {...props} />;
}

export function BreadcrumbList({ className, ...props }: ComponentProps<"ol">) {
  return (
    <ol
      data-slot="breadcrumb-list"
      className={cn(
        "flex flex-wrap items-center gap-1.5 text-sm break-words text-muted-foreground sm:gap-2",
        className,
      )}
      {...props}
    />
  );
}

export function BreadcrumbItem({ className, ...props }: ComponentProps<"li">) {
  return (
    <li
      data-slot="breadcrumb-item"
      className={cn("inline-flex items-center gap-1.5", className)}
      {...props}
    />
  );
}

export interface BreadcrumbLinkProps extends ComponentProps<"a">, AsChildProps {}

/** A link to an ancestor page. Use `asChild` to render your router's link component. */
export function BreadcrumbLink({ className, asChild = false, ...props }: BreadcrumbLinkProps) {
  const Comp = asChild ? Slot.Root : "a";
  return (
    <Comp
      data-slot="breadcrumb-link"
      className={cn(
        "inline-flex items-center gap-1.5 rounded-sm underline-offset-4 transition-colors duration-150 hover:text-foreground hover:underline motion-reduce:transition-none",
        "[&_svg]:size-4 [&_svg]:shrink-0",
        "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
        className,
      )}
      {...props}
    />
  );
}

/** The current page. Not a link, and marked with `aria-current="page"`. */
export function BreadcrumbPage({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="breadcrumb-page"
      aria-current="page"
      className={cn(
        "inline-flex items-center gap-1.5 font-medium text-foreground [&_svg]:size-4 [&_svg]:shrink-0",
        className,
      )}
      {...props}
    />
  );
}

/** The divider between items. Hidden from assistive technology; flips in right-to-left layouts. */
export function BreadcrumbSeparator({ className, children, ...props }: ComponentProps<"li">) {
  return (
    <li
      data-slot="breadcrumb-separator"
      role="presentation"
      aria-hidden="true"
      className={cn("[&>svg]:size-3.5", className)}
      {...props}
    >
      {children ?? <ChevronRight className="rtl:rotate-180" />}
    </li>
  );
}

export interface BreadcrumbEllipsisProps extends ComponentProps<"span"> {
  /** Text for screen readers. Defaults to "More pages". */
  label?: string;
}

/**
 * Stands in for collapsed items on long paths. To let people reach them, wrap it in a button
 * that opens a menu of the hidden pages.
 */
export function BreadcrumbEllipsis({
  className,
  label = "More pages",
  ...props
}: BreadcrumbEllipsisProps) {
  return (
    <span
      data-slot="breadcrumb-ellipsis"
      className={cn("flex size-6 items-center justify-center", className)}
      {...props}
    >
      <Ellipsis aria-hidden="true" className="size-4" />
      <span className="sr-only">{label}</span>
    </span>
  );
}
