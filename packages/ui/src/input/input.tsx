"use client";

import type { ControlSize } from "@tibeb-ui/core";
import { cn } from "@tibeb-ui/utils";
import { cva } from "class-variance-authority";
import type { ComponentProps } from "react";
import { useFieldControlProps } from "../field/field.js";
import { controlSizes, controlSurface } from "../internal/control.js";

export const inputVariants = cva(
  [
    ...controlSurface,
    "flex placeholder:text-muted-foreground",
    "file:me-3 file:h-full file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
  ],
  {
    variants: { size: controlSizes },
    defaultVariants: { size: "md" },
  },
);

export interface InputProps extends Omit<ComponentProps<"input">, "size"> {
  /** Control height and text size. Use `htmlSize` for the native `size` attribute. */
  size?: ControlSize;
  /** The native `size` attribute: the visible width in characters. */
  htmlSize?: number;
  /** Mark the value as invalid: sets `aria-invalid` and the destructive border. */
  invalid?: boolean;
}

/**
 * A single-line text field. Give it an accessible name with a `<Label htmlFor>`, and connect
 * hint or error text with `aria-describedby`.
 */
export function Input({
  className,
  size,
  htmlSize,
  invalid,
  type = "text",
  "aria-invalid": ariaInvalid,
  ...props
}: InputProps) {
  const ownInvalid = invalid || ariaInvalid || undefined;
  const fieldProps = useFieldControlProps({ ...props, "aria-invalid": ownInvalid });
  return (
    <input
      data-slot="input"
      type={type}
      size={htmlSize}
      aria-invalid={ownInvalid}
      className={cn(inputVariants({ size }), className)}
      {...props}
      {...fieldProps}
    />
  );
}
