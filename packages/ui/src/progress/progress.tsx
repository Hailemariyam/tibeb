import { clamp, cn } from "@tibeb-ui/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { Progress as ProgressPrimitive } from "radix-ui";
import type { ComponentProps } from "react";

export const progressVariants = cva("relative w-full overflow-hidden rounded-full bg-muted", {
  variants: {
    size: {
      sm: "h-1",
      md: "h-2",
      lg: "h-3",
    },
  },
  defaultVariants: { size: "md" },
});

const indicatorTones = {
  primary: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
  info: "bg-info",
} as const;

export type ProgressTone = keyof typeof indicatorTones;

export interface ProgressProps
  extends
    Omit<ComponentProps<typeof ProgressPrimitive.Root>, "value">,
    VariantProps<typeof progressVariants> {
  /** Current value from 0 to `max`. `null` or omitted shows an indeterminate animation. */
  value?: number | null;
  tone?: ProgressTone;
}

/**
 * Shows how much of a task is complete. Name it with `aria-label` or `aria-labelledby`, and
 * show the value as text nearby: color and length alone are not enough for everyone.
 */
export function Progress({
  className,
  value = null,
  max = 100,
  size,
  tone = "primary",
  ...props
}: ProgressProps) {
  const determinate = typeof value === "number" && Number.isFinite(value);
  const percent = determinate ? (clamp(value, 0, max) / max) * 100 : 0;

  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      value={determinate ? clamp(value, 0, max) : null}
      max={max}
      className={cn(progressVariants({ size }), className)}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className={cn(
          "h-full rounded-full",
          indicatorTones[tone],
          determinate
            ? "transition-[width] duration-300 ease-out motion-reduce:transition-none"
            : "w-1/3 animate-progress-indeterminate rtl:[animation-direction:reverse] motion-reduce:w-full motion-reduce:animate-none motion-reduce:opacity-40",
        )}
        style={determinate ? { width: `${percent}%` } : undefined}
      />
    </ProgressPrimitive.Root>
  );
}
