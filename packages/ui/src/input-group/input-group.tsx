"use client";

import type { ControlSize } from "@tibeb-ui/core";
import { cn } from "@tibeb-ui/utils";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, MouseEvent } from "react";
import { Button, type ButtonProps } from "../button/button.js";
import { useFieldControlProps } from "../field/field.js";

export const inputGroupVariants = cva(
  [
    "group/input-group relative flex w-full min-w-0 items-center rounded-lg border border-input bg-surface text-surface-foreground shadow-xs backdrop-surface",
    "h-(--input-group-height) transition-[border-color,box-shadow] duration-150 motion-reduce:transition-none",
    // A textarea or a block addon stacks the parts and lets the group grow with its content.
    "has-[>textarea]:h-auto has-[>[data-align^=block]]:h-auto has-[>[data-align^=block]]:flex-col has-[>[data-align^=block]]:items-stretch",
    // The group shows the control's focus, like a single field: ring-colored border and a soft
    // halo. `outline-hidden` keeps a real outline for Windows High Contrast, where shadows drop.
    "has-[[data-slot=input-group-control]:focus-visible:not([aria-invalid=true])]:border-ring has-[[data-slot=input-group-control]:focus-visible:not([aria-invalid=true])]:ring-3 has-[[data-slot=input-group-control]:focus-visible:not([aria-invalid=true])]:ring-ring/20",
    "has-[[data-slot=input-group-control]:focus-visible]:outline-hidden",
    "has-[[aria-invalid=true]]:border-destructive has-[[aria-invalid=true]]:ring-3 has-[[aria-invalid=true]]:ring-destructive/20",
    "has-[[data-slot=input-group-control]:disabled]:cursor-not-allowed has-[[data-slot=input-group-control]:disabled]:bg-muted has-[[data-slot=input-group-control]:disabled]:opacity-50",
  ],
  {
    variants: {
      size: {
        sm: "[--input-group-height:var(--tb-control-sm)]",
        md: "[--input-group-height:var(--tb-control-md)]",
        lg: "[--input-group-height:var(--tb-control-lg)]",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export interface InputGroupProps extends ComponentProps<"div"> {
  /** Height of a single-line group, matching inputs and buttons of the same size. Defaults to "md". */
  size?: ControlSize;
}

/**
 * A text field with addons: icons, text such as "https://" or "ETB", keyboard hints and small
 * buttons, inside one bordered box. Put an `InputGroupInput` or `InputGroupTextarea` in it and
 * place `InputGroupAddon`s around it; the box shows the control's focus, invalid and disabled
 * states. The control keeps its own label (a `Field`, `<Label htmlFor>` or `aria-label`), and
 * addon buttons are separate tab stops after it.
 *
 * @example
 * <InputGroup>
 *   <InputGroupAddon>
 *     <Search aria-hidden="true" />
 *   </InputGroupAddon>
 *   <InputGroupInput type="search" aria-label="Search orders" placeholder="Search…" />
 * </InputGroup>
 */
export function InputGroup({ className, size = "md", ...props }: InputGroupProps) {
  return (
    <div
      data-slot="input-group"
      data-size={size}
      className={cn(inputGroupVariants({ size }), className)}
      {...props}
    />
  );
}

export const inputGroupAddonVariants = cva(
  [
    "flex h-auto cursor-text items-center justify-center gap-2 text-sm text-muted-foreground select-none",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&>svg:not([class*='size-'])]:size-4",
    "group-has-[[data-slot=input-group-control]:disabled]/input-group:cursor-not-allowed",
  ],
  {
    variants: {
      align: {
        "inline-start": "order-first ps-3 has-[>button]:ps-1.5 has-[>kbd]:ps-1.5",
        "inline-end": "order-last pe-3 has-[>button]:pe-1.5 has-[>kbd]:pe-1.5",
        "block-start": "order-first w-full justify-start px-3 pt-2.5 [&.border-b]:pb-2.5",
        "block-end": "order-last w-full justify-start px-3 pb-2.5 [&.border-t]:pt-2.5",
      },
    },
    defaultVariants: { align: "inline-start" },
  },
);

export type InputGroupAddonAlign = NonNullable<
  VariantProps<typeof inputGroupAddonVariants>["align"]
>;

export interface InputGroupAddonProps extends ComponentProps<"div"> {
  /**
   * Where the addon sits: before or after the control on its line (`inline-start`,
   * `inline-end`), or as a full-width row above or below it (`block-start`, `block-end`).
   * Defaults to "inline-start". Keep the source order the same as the visual order, so
   * buttons inside are reached in reading order.
   */
  align?: InputGroupAddonAlign;
}

/**
 * Content beside the control: an icon, `InputGroupText`, a keyboard hint or
 * `InputGroupButton`s. Clicking its empty area focuses the control, like clicking a label.
 * Decorative icons need `aria-hidden="true"`; text that matters for the value (a currency, a
 * domain) should also be in the control's label or description, because screen readers do
 * not read addons with the control.
 *
 * @example
 * <InputGroupAddon align="inline-end">
 *   <InputGroupText>ETB</InputGroupText>
 * </InputGroupAddon>
 */
export function InputGroupAddon({
  className,
  align = "inline-start",
  onClick,
  ...props
}: InputGroupAddonProps) {
  const handleClick = (event: MouseEvent<HTMLDivElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    const addon = event.currentTarget;
    const interactive = (event.target as HTMLElement).closest(
      "a, button, input, label, select, textarea, [tabindex]",
    );
    if (interactive && addon.contains(interactive)) return;
    addon.parentElement
      ?.querySelector<HTMLElement>("[data-slot=input-group-control]:not(:disabled)")
      ?.focus();
  };

  return (
    // A pointer shortcut only: keyboard users reach the control directly with Tab.
    // eslint-disable-next-line jsx-a11y-x/click-events-have-key-events, jsx-a11y-x/no-static-element-interactions
    <div
      data-slot="input-group-addon"
      data-align={align}
      className={cn(inputGroupAddonVariants({ align }), className)}
      onClick={handleClick}
      {...props}
    />
  );
}

/**
 * Plain text or an icon with text inside an addon, such as "https://", "ETB" or a count of
 * results. Muted, so the value stays the focus.
 *
 * @example
 * <InputGroupText>.et</InputGroupText>
 */
export function InputGroupText({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="input-group-text"
      className={cn(
        "flex items-center gap-2 text-sm whitespace-nowrap text-muted-foreground",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  );
}

export type InputGroupButtonSize = "xs" | "icon-xs" | "sm" | "icon-sm";

export interface InputGroupButtonProps extends Omit<ButtonProps, "size"> {
  /**
   * `xs` and `icon-xs` fit inside a single-line group of any size; `sm` and `icon-sm` suit
   * block addons, such as a toolbar under a textarea. Defaults to "xs".
   */
  size?: InputGroupButtonSize;
}

/**
 * A small button inside an addon: copy, clear, show password, send. A `Button` that defaults
 * to the ghost variant and a size that fits the group. Icon-only buttons need an
 * `aria-label`.
 *
 * @example
 * <InputGroupButton size="icon-xs" aria-label="Copy link" onClick={copy}>
 *   <Copy />
 * </InputGroupButton>
 */
export function InputGroupButton({
  className,
  variant = "ghost",
  size = "xs",
  ...props
}: InputGroupButtonProps) {
  return (
    <Button
      data-slot="input-group-button"
      variant={variant}
      size={size}
      className={cn("shadow-none", className)}
      {...props}
    />
  );
}

const controlBase = [
  "w-full min-w-0 flex-1 rounded-none border-0 bg-transparent text-base shadow-none outline-none sm:text-sm",
  "placeholder:text-muted-foreground disabled:cursor-not-allowed",
  "group-data-[size=lg]/input-group:text-base",
];

export interface InputGroupInputProps extends ComponentProps<"input"> {
  /** Mark the value as invalid: sets `aria-invalid`, and the group shows the destructive border. */
  invalid?: boolean;
}

/**
 * The single-line text field of an `InputGroup`. Borderless and transparent: the group draws
 * the box. Inside a `Field` it picks up its id, description, error and required state.
 *
 * @example
 * <InputGroupInput aria-label="Website" placeholder="selam-coffee" />
 */
export function InputGroupInput({
  className,
  invalid,
  type = "text",
  "aria-invalid": ariaInvalid,
  ...props
}: InputGroupInputProps) {
  const ownInvalid = invalid || ariaInvalid || undefined;
  const fieldProps = useFieldControlProps({ ...props, "aria-invalid": ownInvalid });
  return (
    <input
      data-slot="input-group-control"
      type={type}
      aria-invalid={ownInvalid}
      className={cn(
        controlBase,
        // The group's height minus its border, also when block addons stack the parts.
        "h-[calc(var(--input-group-height)-2px)] px-3",
        "group-has-[>[data-align=inline-start]]/input-group:ps-2 group-has-[>[data-align=inline-end]]/input-group:pe-2",
        className,
      )}
      {...props}
      {...fieldProps}
    />
  );
}

export interface InputGroupTextareaProps extends ComponentProps<"textarea"> {
  /** Grow with the content instead of scrolling, in browsers that support `field-sizing`. */
  autoResize?: boolean;
  /** Mark the value as invalid: sets `aria-invalid`, and the group shows the destructive border. */
  invalid?: boolean;
}

/**
 * The multi-line text field of an `InputGroup`, for prompts, messages and notes. Pair it with
 * `block-start` or `block-end` addons for a header or a toolbar. Field wiring works as for
 * `InputGroupInput`.
 *
 * @example
 * <InputGroupTextarea aria-label="Message" autoResize placeholder="Write a message…" />
 */
export function InputGroupTextarea({
  className,
  autoResize = false,
  invalid,
  "aria-invalid": ariaInvalid,
  ...props
}: InputGroupTextareaProps) {
  const ownInvalid = invalid || ariaInvalid || undefined;
  const fieldProps = useFieldControlProps({ ...props, "aria-invalid": ownInvalid });
  return (
    <textarea
      data-slot="input-group-control"
      aria-invalid={ownInvalid}
      className={cn(
        controlBase,
        "block min-h-16 resize-none px-3 py-2.5",
        autoResize && "field-sizing-content max-h-80",
        className,
      )}
      {...props}
      {...fieldProps}
    />
  );
}
