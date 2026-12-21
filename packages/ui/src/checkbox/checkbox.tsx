"use client";

import { useSound } from "@tibeb-ui/sound";
import { cn } from "@tibeb-ui/utils";
import { cva } from "class-variance-authority";
import { Check, Minus } from "lucide-react";
import { Checkbox as CheckboxPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { useFieldControlProps } from "../field/field.js";
import { expandedHitArea } from "../internal/control.js";

export const checkboxVariants = cva(
  [
    "peer shrink-0 rounded-sm border border-input bg-surface text-primary-foreground shadow-xs",
    expandedHitArea,
    "transition-[background-color,border-color] duration-150 motion-reduce:transition-none",
    "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
    "data-[state=checked]:border-primary data-[state=checked]:bg-primary",
    "data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary",
    "aria-invalid:border-destructive",
    "disabled:cursor-not-allowed disabled:opacity-50",
  ],
  {
    variants: {
      size: {
        sm: "size-4 [&_svg]:size-3",
        md: "size-5 [&_svg]:size-3.5",
      },
    },
    defaultVariants: { size: "sm" },
  },
);

export interface CheckboxProps extends ComponentProps<typeof CheckboxPrimitive.Root> {
  size?: "sm" | "md";
  /** Mark the choice as invalid: sets `aria-invalid` and the destructive border. */
  invalid?: boolean;
}

/**
 * A two- or three-state check box. Set `checked="indeterminate"` for a partly selected group.
 * Controlled with `checked` + `onCheckedChange`, or uncontrolled with `defaultChecked`.
 */
export function Checkbox({
  className,
  size,
  invalid,
  "aria-invalid": ariaInvalid,
  onCheckedChange,
  ...props
}: CheckboxProps) {
  const { play } = useSound();
  const ownInvalid = invalid || ariaInvalid || undefined;
  const fieldProps = useFieldControlProps({ ...props, "aria-invalid": ownInvalid });
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      aria-invalid={ownInvalid}
      className={cn(checkboxVariants({ size }), className)}
      {...props}
      {...fieldProps}
      onCheckedChange={(checked) => {
        play(checked === true ? "toggleOn" : "toggleOff");
        onCheckedChange?.(checked);
      }}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-items-center text-current"
      >
        <Check
          aria-hidden="true"
          strokeWidth={3}
          className="in-data-[state=indeterminate]:hidden"
        />
        <Minus
          aria-hidden="true"
          strokeWidth={3}
          className="hidden in-data-[state=indeterminate]:block"
        />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}
