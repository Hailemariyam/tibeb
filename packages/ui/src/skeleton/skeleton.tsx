import { cn } from "@tibeb-ui/utils";
import type { ComponentProps } from "react";

/**
 * A placeholder shaped like content that is still loading. Size it with classes such as
 * `h-4 w-48`. It is hidden from assistive technology: mark the loading region with
 * `aria-busy="true"` and include visually hidden text such as "Loading orders…".
 */
export function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn("animate-pulse rounded-md bg-muted motion-reduce:animate-none", className)}
      {...props}
    />
  );
}
