import { cn } from "@tibeb-ui/utils";
import { Separator as SeparatorPrimitive } from "radix-ui";
import type { ComponentProps } from "react";

export interface SeparatorProps extends ComponentProps<typeof SeparatorPrimitive.Root> {
  /**
   * Decorative separators (the default) are hidden from assistive technology. Set to false when
   * the line divides content into meaningful sections, so it is announced as a separator.
   */
  decorative?: boolean;
}

/** A thin dividing line. Vertical separators stretch to the height of their flex container. */
export function Separator({
  className,
  orientation = "horizontal",
  decorative = true,
  ...props
}: SeparatorProps) {
  return (
    <SeparatorPrimitive.Root
      data-slot="separator"
      orientation={orientation}
      decorative={decorative}
      className={cn(
        "shrink-0 bg-border",
        "data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full",
        "data-[orientation=vertical]:w-px data-[orientation=vertical]:self-stretch",
        className,
      )}
      {...props}
    />
  );
}
