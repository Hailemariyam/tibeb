"use client";

import { useSound } from "@tibeb-ui/sound";
import { menuItemClasses, popoverSurface, usePortalContainer } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { Check, ChevronRight, Circle } from "lucide-react";
import { ContextMenu as MenuPrimitive } from "radix-ui";
import type { ComponentProps } from "react";

/**
 * A menu of actions for an element, opened with a right click, a long press on touch screens,
 * or the keyboard (the Menu key or Shift+F10 on the focused trigger). Context menus are hidden
 * by nature, so every action in one must also be reachable another way, such as a row's
 * actions button.
 */
export function ContextMenu(props: ComponentProps<typeof MenuPrimitive.Root>) {
  return <MenuPrimitive.Root data-slot="context-menu" {...props} />;
}

/**
 * The area that opens the menu. Make it focusable (`tabIndex={0}` or a focusable child via
 * `asChild`) so keyboard users can open it with the Menu key or Shift+F10.
 */
export function ContextMenuTrigger(props: ComponentProps<typeof MenuPrimitive.Trigger>) {
  return <MenuPrimitive.Trigger data-slot="context-menu-trigger" {...props} />;
}

export function ContextMenuGroup(props: ComponentProps<typeof MenuPrimitive.Group>) {
  return <MenuPrimitive.Group data-slot="context-menu-group" {...props} />;
}

export function ContextMenuSub(props: ComponentProps<typeof MenuPrimitive.Sub>) {
  return <MenuPrimitive.Sub data-slot="context-menu-sub" {...props} />;
}

export function ContextMenuRadioGroup(props: ComponentProps<typeof MenuPrimitive.RadioGroup>) {
  return <MenuPrimitive.RadioGroup data-slot="context-menu-radio-group" {...props} />;
}

const menuContent = [
  popoverSurface,
  "min-w-[min(12rem,var(--radix-context-menu-content-available-width))] max-w-(--radix-context-menu-content-available-width) overflow-x-hidden overflow-y-auto p-1",
  "data-[state=open]:animate-scale-in data-[state=closed]:animate-scale-out motion-reduce:animate-none",
];

export interface ContextMenuContentProps extends ComponentProps<typeof MenuPrimitive.Content> {
  /** Element to portal into. Defaults to `document.body`. */
  container?: ComponentProps<typeof MenuPrimitive.Portal>["container"];
}

export function ContextMenuContent({ className, container, ...props }: ContextMenuContentProps) {
  return (
    <MenuPrimitive.Portal container={usePortalContainer(container)}>
      <MenuPrimitive.Content
        data-slot="context-menu-content"
        className={cn(
          menuContent,
          "max-h-(--radix-context-menu-content-available-height) origin-(--radix-context-menu-content-transform-origin)",
          className,
        )}
        {...props}
      />
    </MenuPrimitive.Portal>
  );
}

export interface ContextMenuItemProps extends ComponentProps<typeof MenuPrimitive.Item> {
  /** `destructive` colors the item for actions such as delete. */
  variant?: "default" | "destructive";
  /** Indent the item to line up with items that have an icon or indicator. */
  inset?: boolean;
}

/** An action. Use `onSelect` rather than `onClick` so keyboard activation works the same. */
export function ContextMenuItem({
  className,
  variant = "default",
  inset = false,
  onSelect,
  ...props
}: ContextMenuItemProps) {
  const { play } = useSound();
  return (
    <MenuPrimitive.Item
      data-slot="context-menu-item"
      data-variant={variant}
      data-inset={inset ? "" : undefined}
      className={cn(
        menuItemClasses,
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
export function ContextMenuCheckboxItem({
  className,
  children,
  onCheckedChange,
  ...props
}: ComponentProps<typeof MenuPrimitive.CheckboxItem>) {
  const { play } = useSound();
  return (
    <MenuPrimitive.CheckboxItem
      data-slot="context-menu-checkbox-item"
      className={cn(menuItemClasses, "ps-8", className)}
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

/** One choice in a `ContextMenuRadioGroup`. */
export function ContextMenuRadioItem({
  className,
  children,
  onSelect,
  ...props
}: ComponentProps<typeof MenuPrimitive.RadioItem>) {
  const { play } = useSound();
  return (
    <MenuPrimitive.RadioItem
      data-slot="context-menu-radio-item"
      className={cn(menuItemClasses, "ps-8", className)}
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

export interface ContextMenuLabelProps extends ComponentProps<typeof MenuPrimitive.Label> {
  inset?: boolean;
}

/** A non-interactive heading for a group of items. */
export function ContextMenuLabel({ className, inset = false, ...props }: ContextMenuLabelProps) {
  return (
    <MenuPrimitive.Label
      data-slot="context-menu-label"
      className={cn(
        "px-2 py-1.5 text-xs font-medium text-muted-foreground",
        inset && "ps-8",
        className,
      )}
      {...props}
    />
  );
}

export function ContextMenuSeparator({
  className,
  ...props
}: ComponentProps<typeof MenuPrimitive.Separator>) {
  return (
    <MenuPrimitive.Separator
      data-slot="context-menu-separator"
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  );
}

/** A visual shortcut hint next to an item. Register the shortcut yourself. */
export function ContextMenuShortcut({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="context-menu-shortcut"
      className={cn(
        "ms-auto text-xs tracking-widest text-muted-foreground [unicode-bidi:plaintext]",
        className,
      )}
      {...props}
    />
  );
}

export interface ContextMenuSubTriggerProps extends ComponentProps<
  typeof MenuPrimitive.SubTrigger
> {
  inset?: boolean;
}

export function ContextMenuSubTrigger({
  className,
  inset = false,
  children,
  ...props
}: ContextMenuSubTriggerProps) {
  return (
    <MenuPrimitive.SubTrigger
      data-slot="context-menu-sub-trigger"
      className={cn(menuItemClasses, "data-[state=open]:bg-muted", inset && "ps-8", className)}
      {...props}
    >
      {children}
      <ChevronRight aria-hidden="true" className="ms-auto rtl:rotate-180" />
    </MenuPrimitive.SubTrigger>
  );
}

export interface ContextMenuSubContentProps extends ComponentProps<
  typeof MenuPrimitive.SubContent
> {
  container?: ComponentProps<typeof MenuPrimitive.Portal>["container"];
}

export function ContextMenuSubContent({
  className,
  container,
  ...props
}: ContextMenuSubContentProps) {
  return (
    <MenuPrimitive.Portal container={usePortalContainer(container)}>
      <MenuPrimitive.SubContent
        data-slot="context-menu-sub-content"
        className={cn(
          menuContent,
          "origin-(--radix-context-menu-content-transform-origin)",
          className,
        )}
        {...props}
      />
    </MenuPrimitive.Portal>
  );
}
