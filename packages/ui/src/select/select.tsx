"use client";

import { useSound } from "@tibeb-ui/sound";
import type { ControlSize } from "@tibeb-ui/core";
import { cn } from "@tibeb-ui/utils";
import { cva } from "class-variance-authority";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { Select as SelectPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { useFieldControlProps } from "../field/field.js";
import { controlSizes, controlSurface } from "../internal/control.js";
import { menuItem, popoverSurface } from "../internal/popover.js";
import { usePortalContainer } from "../internal/portal-container.js";

/**
 * Root of a select. Controlled with `value` + `onValueChange`, or uncontrolled with
 * `defaultValue`. Pass `name` to submit the value with a form.
 */
export function Select({ onValueChange, ...props }: ComponentProps<typeof SelectPrimitive.Root>) {
  const { play } = useSound();
  return (
    <SelectPrimitive.Root
      data-slot="select"
      {...props}
      onValueChange={(value) => {
        play("select");
        onValueChange?.(value);
      }}
    />
  );
}

export function SelectGroup(props: ComponentProps<typeof SelectPrimitive.Group>) {
  return <SelectPrimitive.Group data-slot="select-group" {...props} />;
}

/** Shows the selected item's text, or `placeholder` when nothing is selected. */
export function SelectValue(props: ComponentProps<typeof SelectPrimitive.Value>) {
  return <SelectPrimitive.Value data-slot="select-value" {...props} />;
}

export const selectTriggerVariants = cva(
  [
    ...controlSurface,
    "flex items-center justify-between gap-2 text-start whitespace-nowrap",
    // The value fills the space, so an icon placed before it stays at the start.
    "[&>[data-slot=select-value]]:flex-1",
    "data-placeholder:text-muted-foreground",
    "[&>span]:line-clamp-1 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ],
  {
    variants: { size: controlSizes },
    defaultVariants: { size: "md" },
  },
);

export interface SelectTriggerProps extends ComponentProps<typeof SelectPrimitive.Trigger> {
  size?: ControlSize;
  /** Mark the value as invalid: sets `aria-invalid` and the destructive border. */
  invalid?: boolean;
}

/** The button that opens the list. Label it with `<Label htmlFor>` matching its `id`. */
export function SelectTrigger({
  className,
  size,
  invalid,
  "aria-invalid": ariaInvalid,
  children,
  ...props
}: SelectTriggerProps) {
  const ownInvalid = invalid || ariaInvalid || undefined;
  // Buttons have no required attribute, so a required Field is announced with aria-required.
  const { required, ...fieldProps } = useFieldControlProps({
    ...props,
    "aria-invalid": ownInvalid,
  });
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      aria-invalid={ownInvalid}
      aria-required={required}
      className={cn(selectTriggerVariants({ size }), className)}
      {...props}
      {...fieldProps}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <ChevronDown aria-hidden="true" className="text-muted-foreground" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
}

export function SelectScrollUpButton({
  className,
  ...props
}: ComponentProps<typeof SelectPrimitive.ScrollUpButton>) {
  return (
    <SelectPrimitive.ScrollUpButton
      data-slot="select-scroll-up-button"
      className={cn("flex cursor-default items-center justify-center py-1", className)}
      {...props}
    >
      <ChevronUp aria-hidden="true" className="size-4" />
    </SelectPrimitive.ScrollUpButton>
  );
}

export function SelectScrollDownButton({
  className,
  ...props
}: ComponentProps<typeof SelectPrimitive.ScrollDownButton>) {
  return (
    <SelectPrimitive.ScrollDownButton
      data-slot="select-scroll-down-button"
      className={cn("flex cursor-default items-center justify-center py-1", className)}
      {...props}
    >
      <ChevronDown aria-hidden="true" className="size-4" />
    </SelectPrimitive.ScrollDownButton>
  );
}

export interface SelectContentProps extends ComponentProps<typeof SelectPrimitive.Content> {
  /** Element to portal into. Defaults to `document.body`. */
  container?: ComponentProps<typeof SelectPrimitive.Portal>["container"];
}

/**
 * The list of options, rendered in a portal. `position="popper"` (the default) places it below
 * the trigger at the trigger's width; `"item-aligned"` overlays the selected item on the trigger.
 */
export function SelectContent({
  className,
  children,
  position = "popper",
  sideOffset = 4,
  container,
  ...props
}: SelectContentProps) {
  const popper = position === "popper";
  return (
    <SelectPrimitive.Portal container={usePortalContainer(container)}>
      <SelectPrimitive.Content
        data-slot="select-content"
        position={position}
        sideOffset={popper ? sideOffset : undefined}
        className={cn(
          popoverSurface,
          "relative min-w-32 overflow-x-hidden overflow-y-auto",
          "origin-(--radix-select-content-transform-origin) data-[state=open]:animate-scale-in motion-reduce:animate-none",
          popper &&
            "max-h-(--radix-select-content-available-height) min-w-(--radix-select-trigger-width)",
          className,
        )}
        {...props}
      >
        <SelectScrollUpButton />
        <SelectPrimitive.Viewport
          data-slot="select-viewport"
          className={cn("p-1", popper && "w-full min-w-(--radix-select-trigger-width) scroll-my-1")}
        >
          {children}
        </SelectPrimitive.Viewport>
        <SelectScrollDownButton />
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  );
}

/** A heading for a `SelectGroup`. */
export function SelectLabel({ className, ...props }: ComponentProps<typeof SelectPrimitive.Label>) {
  return (
    <SelectPrimitive.Label
      data-slot="select-label"
      className={cn("px-2 py-1.5 text-xs font-medium text-muted-foreground", className)}
      {...props}
    />
  );
}

/** One option. Children become the text shown in the trigger and used for type-ahead. */
export function SelectItem({
  className,
  children,
  ...props
}: ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(menuItem, "w-full pe-8", className)}
      {...props}
    >
      <span className="absolute end-2 flex size-4 items-center justify-center">
        <SelectPrimitive.ItemIndicator>
          <Check aria-hidden="true" />
        </SelectPrimitive.ItemIndicator>
      </span>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  );
}

export function SelectSeparator({
  className,
  ...props
}: ComponentProps<typeof SelectPrimitive.Separator>) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  );
}
