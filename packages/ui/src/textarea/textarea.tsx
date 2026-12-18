"use client";

import { cn } from "@tibeb-ui/utils";
import { cva } from "class-variance-authority";
import type { ComponentProps } from "react";
import { useFieldControlProps } from "../field/field.js";
import { controlSurface } from "../internal/control.js";

export const textareaVariants = cva(
  [
    ...controlSurface,
    "block min-h-20 px-3 py-2 text-base sm:text-sm placeholder:text-muted-foreground",
  ],
  {
    variants: {
      autoResize: {
        // field-sizing grows the box with its content where supported; elsewhere it falls back
        // to a fixed height that the user can resize.
        true: "field-sizing-content resize-none",
        false: "resize-y",
      },
    },
    defaultVariants: { autoResize: false },
  },
);

export interface TextareaProps extends ComponentProps<"textarea"> {
  /** Grow with the content instead of scrolling, in browsers that support `field-sizing`. */
  autoResize?: boolean;
  /** Mark the value as invalid: sets `aria-invalid` and the destructive border. */
  invalid?: boolean;
}

/** A multi-line text field. Label it like an `Input`. */
export function Textarea({
  className,
  autoResize,
  invalid,
  "aria-invalid": ariaInvalid,
  ...props
}: TextareaProps) {
  const ownInvalid = invalid || ariaInvalid || undefined;
  const fieldProps = useFieldControlProps({ ...props, "aria-invalid": ownInvalid });
  return (
    <textarea
      data-slot="textarea"
      aria-invalid={ownInvalid}
      className={cn(textareaVariants({ autoResize }), className)}
      {...props}
      {...fieldProps}
    />
  );
}
