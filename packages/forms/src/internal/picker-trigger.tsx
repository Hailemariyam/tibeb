"use client";

import type { ControlSize } from "@tibeb-ui/core";
import { selectTriggerVariants, useFieldControlProps } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import type { ComponentProps, ReactNode } from "react";

export interface PickerTriggerProps extends ComponentProps<"button"> {
  size?: ControlSize;
  /** Mark the value as invalid: sets `aria-invalid` and the destructive border. */
  invalid?: boolean;
  /** Shown, dimmed, when there is no value. */
  placeholder: string;
  /** Icon at the end of the trigger. */
  icon?: ReactNode;
}

function hasContent(node: ReactNode): boolean {
  return node !== undefined && node !== null && node !== false && node !== "";
}

/**
 * The button that opens a picker (date, combobox, multi-select). It is a select-only
 * combobox, like the Select trigger: the Field label names it and its text is read as the
 * current value ("Due date, combobox, Mar 4, 2026"). It joins the surrounding Field for its id,
 * description, invalid and required state.
 */
export function PickerTrigger({
  className,
  size,
  invalid,
  placeholder,
  icon,
  children,
  "aria-invalid": ariaInvalid,
  "aria-expanded": ariaExpanded = false,
  "aria-controls": ariaControls,
  ...props
}: PickerTriggerProps) {
  const ownInvalid = invalid || ariaInvalid || undefined;
  // Buttons have no required attribute, so a required Field is announced with aria-required.
  const { required, ...fieldProps } = useFieldControlProps({
    ...props,
    "aria-invalid": ownInvalid,
  });
  const hasValue = hasContent(children);

  return (
    <button
      type="button"
      role="combobox"
      data-slot="picker-trigger"
      data-placeholder={hasValue ? undefined : ""}
      // Set by the PopoverTrigger it is wrapped in.
      aria-expanded={ariaExpanded}
      aria-controls={ariaControls}
      aria-invalid={ownInvalid}
      aria-required={required}
      className={cn(selectTriggerVariants({ size }), className)}
      {...props}
      {...fieldProps}
    >
      <span className="min-w-0 flex-1 text-start">{hasValue ? children : placeholder}</span>
      {icon}
    </button>
  );
}
