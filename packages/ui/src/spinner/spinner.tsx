import { cn } from "@tibeb-ui/utils";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

export const spinnerVariants = cva("animate-spin motion-reduce:[animation-duration:1.6s]", {
  variants: {
    size: {
      xs: "size-3",
      sm: "size-4",
      md: "size-5",
      lg: "size-6",
      xl: "size-8",
    },
  },
  defaultVariants: { size: "md" },
});

export interface SpinnerProps
  extends Omit<ComponentProps<"span">, "children">, VariantProps<typeof spinnerVariants> {
  /** Text announced to screen readers. Defaults to "Loading". */
  label?: string;
  /**
   * Hide the spinner from assistive technology. Use when surrounding UI already communicates
   * the loading state, for example a button with `aria-busy`.
   */
  decorative?: boolean;
}

/** An indeterminate loading indicator. Inherits the current text color. */
export function Spinner({
  size,
  label = "Loading",
  decorative = false,
  className,
  ...props
}: SpinnerProps) {
  return (
    <span
      data-slot="spinner"
      role={decorative ? undefined : "status"}
      aria-hidden={decorative || undefined}
      className={cn("inline-flex shrink-0", className)}
      {...props}
    >
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={spinnerVariants({ size })}>
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
        <path
          d="M21 12a9 9 0 0 0-9-9"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
      {decorative ? null : <span className="sr-only">{label}</span>}
    </span>
  );
}
