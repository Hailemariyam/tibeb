"use client";

import { useSound } from "@tibeb-ui/sound";
import { cn } from "@tibeb-ui/utils";
import { Check, ChevronRight, Circle } from "lucide-react";
import { DropdownMenu as MenuPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { menuItem, popoverSurface } from "../internal/popover.js";
import { usePortalContainer } from "../internal/portal-container.js";

/**
 * A menu of actions or options opened from a button. Arrow keys move between items, typing
 * jumps to a matching item, Escape closes and returns focus to the trigger.
 */
export function DropdownMenu(props: ComponentProps<typeof MenuPrimitive.Root>) {
  return <MenuPrimitive.Root data-slot="dropdown-menu" {...props} />;
}

/** Opens the menu. Use `asChild` with a `Button`. */
export function DropdownMenuTrigger(props: ComponentProps<typeof MenuPrimitive.Trigger>) {
  return <MenuPrimitive.Trigger data-slot="dropdown-menu-trigger" {...props} />;
}

export function DropdownMenuGroup(props: ComponentProps<typeof MenuPrimitive.Group>) {
  return <MenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />;
}

export function DropdownMenuSub(props: ComponentProps<typeof MenuPrimitive.Sub>) {
  return <MenuPrimitive.Sub data-slot="dropdown-menu-sub" {...props} />;
}

export function DropdownMenuRadioGroup(props: ComponentProps<typeof MenuPrimitive.RadioGroup>) {
  return <MenuPrimitive.RadioGroup data-slot="dropdown-menu-radio-group" {...props} />;
}

const menuContent = [
  popoverSurface,
  "min-w-[min(11rem,var(--radix-dropdown-menu-content-available-width))] max-w-(--radix-dropdown-menu-content-available-width) overflow-x-hidden overflow-y-auto p-1",
  "data-[state=open]:animate-scale-in data-[state=closed]:animate-scale-out motion-reduce:animate-none",
];

export interface DropdownMenuContentProps extends ComponentProps<typeof MenuPrimitive.Content> {
  /** Element to portal into. Defaults to `document.body`. */
  container?: ComponentProps<typeof MenuPrimitive.Portal>["container"];
}

export function DropdownMenuContent({
  className,
  sideOffset = 4,
  align = "start",
  container,
  ...props
}: DropdownMenuContentProps) {
  return (
    <MenuPrimitive.Portal container={usePortalContainer(container)}>
      <MenuPrimitive.Content
        data-slot="dropdown-menu-content"
        sideOffset={sideOffset}
        align={align}
        className={cn(
          menuContent,
          "max-h-(--radix-dropdown-menu-content-available-height) origin-(--radix-dropdown-menu-content-transform-origin)",
          className,
        )}
        {...props}
      />
    </MenuPrimitive.Portal>
  );
}

export interface DropdownMenuItemProps extends ComponentProps<typeof MenuPrimitive.Item> {
  /** `destructive` colors the item for actions such as delete. */
  variant?: "default" | "destructive";
  /** Indent the item to line up with items that have an icon or indicator. */
  inset?: boolean;
}

/** An action. Use `onSelect` rather than `onClick` so keyboard activation works the same. */
export function DropdownMenuItem({
  className,
  variant = "default",
  inset = false,
  onSelect,
  ...props
}: DropdownMenuItemProps) {
  const { play } = useSound();
  return (
    <MenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-variant={variant}
      data-inset={inset ? "" : undefined}
      className={cn(
        menuItem,
        "data-inset:ps-8",
        "data-[variant=destructive]:text-destructive-emphasis data-[variant=destructive]:data-highlighted:bg-destructive-soft data-[variant=destructive]:data-highlighted:text-destructive-emphasis",
        className,
      )}
      {...props}
      onSelect={(event) => {
        play("select");
        onSelect?.(event);
      }}
    />
  );
}

const indicatorSlot =
  "pointer-events-none absolute start-2 flex size-4 items-center justify-center";

/** An option that toggles on and off. Announced as a checkbox menu item. */
export function DropdownMenuCheckboxItem({
  className,
  children,
  onCheckedChange,
  ...props
}: ComponentProps<typeof MenuPrimitive.CheckboxItem>) {
  const { play } = useSound();
  return (
    <MenuPrimitive.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      className={cn(menuItem, "ps-8", className)}
      {...props}
      onCheckedChange={(checked) => {
        play(checked ? "toggleOn" : "toggleOff");
        onCheckedChange?.(checked);
      }}
    >
      <span className={indicatorSlot}>
        <MenuPrimitive.ItemIndicator>
          <Check aria-hidden="true" />
        </MenuPrimitive.ItemIndicator>
      </span>
      {children}
    </MenuPrimitive.CheckboxItem>
  );
}

/** One choice in a `DropdownMenuRadioGroup`. */
export function DropdownMenuRadioItem({
  className,
  children,
  onSelect,
  ...props
}: ComponentProps<typeof MenuPrimitive.RadioItem>) {
  const { play } = useSound();
  return (
    <MenuPrimitive.RadioItem
      data-slot="dropdown-menu-radio-item"
      className={cn(menuItem, "ps-8", className)}
      {...props}
      onSelect={(event) => {
        play("select");
        onSelect?.(event);
      }}
    >
      <span className={indicatorSlot}>
        <MenuPrimitive.ItemIndicator>
          <Circle aria-hidden="true" className="size-2 fill-current" />
        </MenuPrimitive.ItemIndicator>
      </span>
      {children}
    </MenuPrimitive.RadioItem>
  );
}

export interface DropdownMenuLabelProps extends ComponentProps<typeof MenuPrimitive.Label> {
  inset?: boolean;
}

/** A non-interactive heading for a group of items. */
export function DropdownMenuLabel({ className, inset = false, ...props }: DropdownMenuLabelProps) {
  return (
    <MenuPrimitive.Label
      data-slot="dropdown-menu-label"
      className={cn(
        "px-2 py-1.5 text-xs font-medium text-muted-foreground",
        inset && "ps-8",
        className,
      )}
      {...props}
    />
  );
}

export function DropdownMenuSeparator({
  className,
  ...props
}: ComponentProps<typeof MenuPrimitive.Separator>) {
  return (
    <MenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  );
}

/**
 * Shows a keyboard shortcut next to an item. It is a visual hint only: register the shortcut
 * yourself, and hide it from assistive technology if it duplicates `aria-keyshortcuts`.
 */
export function DropdownMenuShortcut({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="dropdown-menu-shortcut"
      className={cn(
        "ms-auto text-xs tracking-widest text-muted-foreground [unicode-bidi:plaintext]",
        className,
      )}
      {...props}
    />
  );
}

export interface DropdownMenuSubTriggerProps extends ComponentProps<
  typeof MenuPrimitive.SubTrigger
> {
  inset?: boolean;
}

/** Opens a submenu with the pointer, Enter, Space or the arrow key toward the submenu. */
export function DropdownMenuSubTrigger({
  className,
  inset = false,
  children,
  ...props
}: DropdownMenuSubTriggerProps) {
  return (
    <MenuPrimitive.SubTrigger
      data-slot="dropdown-menu-sub-trigger"
      className={cn(menuItem, "data-[state=open]:bg-muted", inset && "ps-8", className)}
      {...props}
    >
      {children}
      <ChevronRight aria-hidden="true" className="ms-auto rtl:rotate-180" />
    </MenuPrimitive.SubTrigger>
  );
}

export interface DropdownMenuSubContentProps extends ComponentProps<
  typeof MenuPrimitive.SubContent
> {
  container?: ComponentProps<typeof MenuPrimitive.Portal>["container"];
}

export function DropdownMenuSubContent({
  className,
  container,
  ...props
}: DropdownMenuSubContentProps) {
  return (
    <MenuPrimitive.Portal container={usePortalContainer(container)}>
      <MenuPrimitive.SubContent
        data-slot="dropdown-menu-sub-content"
        className={cn(
          menuContent,
          "origin-(--radix-dropdown-menu-content-transform-origin)",
          className,
        )}
        {...props}
      />
    </MenuPrimitive.Portal>
  );
}
