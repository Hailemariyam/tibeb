import { cn } from "@tibeb-ui/utils";
import { Label as LabelPrimitive } from "radix-ui";
import type { ComponentProps } from "react";

export interface LabelProps extends ComponentProps<typeof LabelPrimitive.Root> {
  /**
   * Show a required marker after the text. The marker is hidden from assistive technology,
   * so also set `required` on the control itself, which screen readers announce.
   */
  required?: boolean;
}

/**
 * Names a form control. Point `htmlFor` at the control's `id`, or wrap the control.
 * Place the label before its control as a sibling to get the disabled styling.
 */
export function Label({ className, required = false, children, ...props }: LabelProps) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn(
        "inline-flex items-center gap-1 text-sm leading-snug font-medium text-foreground select-none",
        "peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        className,
      )}
      {...props}
    >
      {children}
      {required ? (
        <span aria-hidden="true" data-slot="label-required" className="text-destructive">
          *
        </span>
      ) : null}
    </LabelPrimitive.Root>
  );
}
