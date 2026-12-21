"use client";

import { useSound } from "@tibeb-ui/sound";
import type { Orientation } from "@tibeb-ui/core";
import { cn } from "@tibeb-ui/utils";
import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { useField, useFieldControlProps } from "../field/field.js";
import { expandedHitArea } from "../internal/control.js";

export interface RadioGroupProps extends ComponentProps<typeof RadioGroupPrimitive.Root> {
  /** Layout and arrow-key direction. Defaults to vertical. */
  orientation?: Orientation;
}

/**
 * A set of mutually exclusive options. Tab moves into the group, arrow keys move between
 * options. Name the group with `aria-label` or `aria-labelledby` (for example a fieldset
 * legend's id).
 */
export function RadioGroup({
  className,
  orientation = "vertical",
  onValueChange,
  ...props
}: RadioGroupProps) {
  const { play } = useSound();
  const field = useField();
  const fieldProps = useFieldControlProps(props);
  // A label cannot point at a group with htmlFor, so a Field's label names it by id instead.
  const labelledBy =
    field && !props["aria-label"] && !props["aria-labelledby"] ? field.labelId : undefined;
  return (
    <RadioGroupPrimitive.Root
      data-slot="radio-group"
      orientation={orientation}
      aria-labelledby={labelledBy}
      className={cn(
        orientation === "horizontal" ? "flex flex-wrap gap-x-6 gap-y-3" : "grid gap-3",
        className,
      )}
      {...props}
      {...fieldProps}
      onValueChange={(value) => {
        play("select");
        onValueChange?.(value);
      }}
    />
  );
}

export interface RadioGroupItemProps extends ComponentProps<typeof RadioGroupPrimitive.Item> {
  /** Mark the option as invalid: sets `aria-invalid` and the destructive border. */
  invalid?: boolean;
}

/** One option in a `RadioGroup`. Label it with a `<Label htmlFor>` that matches its `id`. */
export function RadioGroupItem({
  className,
  invalid,
  "aria-invalid": ariaInvalid,
  ...props
}: RadioGroupItemProps) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-group-item"
      aria-invalid={invalid || ariaInvalid || undefined}
      className={cn(
        "peer aspect-square size-4 shrink-0 rounded-full border border-input bg-surface shadow-xs",
        expandedHitArea,
        "transition-[border-color] duration-150 motion-reduce:transition-none",
        "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
        "data-[state=checked]:border-primary aria-invalid:border-destructive in-aria-invalid:border-destructive",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <RadioGroupPrimitive.Indicator
        data-slot="radio-group-indicator"
        className="grid size-full place-items-center"
      >
        <span className="size-2 rounded-full bg-primary forced-colors:bg-[CanvasText]" />
      </RadioGroupPrimitive.Indicator>
    </RadioGroupPrimitive.Item>
  );
}
