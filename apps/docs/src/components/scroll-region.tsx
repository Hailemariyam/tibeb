import { cn } from "@tibeb-ui/utils";
import type { ComponentProps } from "react";

export interface ScrollRegionProps extends ComponentProps<"div"> {
  /** Accessible name announced when the region receives focus. */
  label: string;
}

/**
 * A labelled scroll container that keyboard users can focus and scroll (WCAG 2.1.1).
 * Use it for wide tables and other content that may overflow.
 */
export function ScrollRegion({ label, className, ...props }: ScrollRegionProps) {
  return (
    <div
      role="region"
      aria-label={label}
      // Scrollable content must be reachable by keyboard, so the region joins the tab order.
      // eslint-disable-next-line jsx-a11y-x/no-noninteractive-tabindex
      tabIndex={0}
      className={cn(
        "overflow-auto rounded-xl border outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
        className,
      )}
      {...props}
    />
  );
}
