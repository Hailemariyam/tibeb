"use client";

import { useSound } from "@tibeb-ui/sound";
import { menuItemClasses, popoverSurface, usePortalContainer } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { Check, ChevronRight, Circle } from "lucide-react";
import { Menubar as MenubarPrimitive } from "radix-ui";
import type { ComponentProps } from "react";

/**
 * A persistent row of menus, like the File, Edit and View menus of a desktop editor. Tab moves
 * to the bar as one stop and arrow keys move between its menus (reversed in right-to-left).
 * Enter, Space or Arrow Down opens a menu; inside, arrow keys move between items, Arrow Left
 * and Right move to the neighboring menu, typing jumps to a matching item and Escape closes it.
 * Once a menu is open, hovering another trigger opens that one instead. Give the bar an
 * `aria-label` when the page has more than one.
 *
 * @example
 * <Menubar aria-label="Document">
 *   <MenubarMenu>
 *     <MenubarTrigger>File</MenubarTrigger>
 *     <MenubarContent>
 *       <MenubarItem onSelect={createDocument}>
 *         New document <MenubarShortcut aria-hidden="true">⌘N</MenubarShortcut>
 *       </MenubarItem>
 *     </MenubarContent>
 *   </MenubarMenu>
 * </Menubar>
 */
export function Menubar({ className, ...props }: ComponentProps<typeof MenubarPrimitive.Root>) {
  return (
    <MenubarPrimitive.Root
      data-slot="menubar"
      className={cn(
        "flex h-control-md items-center gap-1 rounded-lg border bg-surface p-1 text-surface-foreground shadow-xs backdrop-surface",
        className,
      )}
      {...props}
    />
  );
}

/** One menu in the bar: a `MenubarTrigger` and its `MenubarContent`. */
export function MenubarMenu(props: ComponentProps<typeof MenubarPrimitive.Menu>) {
  return <MenubarPrimitive.Menu data-slot="menubar-menu" {...props} />;
}

/** The button in the bar that opens its menu. Announced as a menu item with a submenu. */
export function MenubarTrigger({
  className,
  ...props
}: ComponentProps<typeof MenubarPrimitive.Trigger>) {
  return (
    <MenubarPrimitive.Trigger
      data-slot="menubar-trigger"
      className={cn(
        "flex h-full items-center gap-1.5 rounded-md px-2 text-sm font-medium whitespace-nowrap select-none",
        "transition-colors duration-150 motion-reduce:transition-none",
        // outline-none also clears Tailwind's outline style, so the focus ring sets solid again.
        "outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring focus-visible:outline-solid",
        "hover:bg-muted data-highlighted:bg-muted data-[state=open]:bg-muted data-[state=open]:text-foreground",
        // Forced colors drop the fill, so the open menu's trigger keeps an outline.
        "forced-colors:data-[state=open]:outline-1 forced-colors:data-[state=open]:outline-offset-1 forced-colors:data-[state=open]:outline-solid",
        "data-disabled:pointer-events-none data-disabled:opacity-50",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  );
}

export function MenubarGroup(props: ComponentProps<typeof MenubarPrimitive.Group>) {
  return <MenubarPrimitive.Group data-slot="menubar-group" {...props} />;
}

export function MenubarSub(props: ComponentProps<typeof MenubarPrimitive.Sub>) {
  return <MenubarPrimitive.Sub data-slot="menubar-sub" {...props} />;
}

export function MenubarRadioGroup(props: ComponentProps<typeof MenubarPrimitive.RadioGroup>) {
  return <MenubarPrimitive.RadioGroup data-slot="menubar-radio-group" {...props} />;
}

const menuContent = [
  popoverSurface,
  "min-w-[min(12rem,var(--radix-menubar-content-available-width))] max-w-(--radix-menubar-content-available-width) overflow-x-hidden overflow-y-auto p-1",
  "data-[state=open]:animate-scale-in data-[state=closed]:animate-scale-out motion-reduce:animate-none",
];

export interface MenubarContentProps extends ComponentProps<typeof MenubarPrimitive.Content> {
  /** Element to portal into. Defaults to the nearest `PortalContainerProvider`, else `document.body`. */
  container?: ComponentProps<typeof MenubarPrimitive.Portal>["container"];
}

/**
 * The menu that drops from a trigger. It lines up with the bar's inner edge and opens just
 * below the bar.
 */
export function MenubarContent({
  className,
  align = "start",
  alignOffset = -4,
  sideOffset = 8,
  container,
  ...props
}: MenubarContentProps) {
  return (
    <MenubarPrimitive.Portal container={usePortalContainer(container)}>
      <MenubarPrimitive.Content
        data-slot="menubar-content"
        align={align}
        alignOffset={alignOffset}
        sideOffset={sideOffset}
        className={cn(
          menuContent,
          "max-h-(--radix-menubar-content-available-height) origin-(--radix-menubar-content-transform-origin)",
          className,
        )}
        {...props}
      />
    </MenubarPrimitive.Portal>
  );
}

export interface MenubarItemProps extends ComponentProps<typeof MenubarPrimitive.Item> {
  /** `destructive` colors the item for actions such as delete. */
  variant?: "default" | "destructive";
  /** Indent the item to line up with items that have an icon or indicator. */
  inset?: boolean;
}

/** An action. Use `onSelect` rather than `onClick` so keyboard activation works the same. */
export function MenubarItem({
  className,
  variant = "default",
  inset = false,
  onSelect,
  ...props
}: MenubarItemProps) {
  const { play } = useSound();
  return (
    <MenubarPrimitive.Item
      data-slot="menubar-item"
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

/** An option that toggles on and off, such as "Show ruler". Announced as a checkbox menu item. */
export function MenubarCheckboxItem({
  className,
  children,
  onCheckedChange,
  ...props
}: ComponentProps<typeof MenubarPrimitive.CheckboxItem>) {
  const { play } = useSound();
  return (
    <MenubarPrimitive.CheckboxItem
      data-slot="menubar-checkbox-item"
      className={cn(menuItemClasses, "ps-8", className)}
      {...props}
      onCheckedChange={(checked) => {
        play(checked ? "toggleOn" : "toggleOff");
        onCheckedChange?.(checked);
      }}
    >
      <span className={indicatorSlot}>
        <MenubarPrimitive.ItemIndicator>
          <Check aria-hidden="true" />
        </MenubarPrimitive.ItemIndicator>
      </span>
      {children}
    </MenubarPrimitive.CheckboxItem>
  );
}

/** One choice in a `MenubarRadioGroup`. Announced as a radio menu item. */
export function MenubarRadioItem({
  className,
  children,
  onSelect,
  ...props
}: ComponentProps<typeof MenubarPrimitive.RadioItem>) {
  const { play } = useSound();
  return (
    <MenubarPrimitive.RadioItem
      data-slot="menubar-radio-item"
      className={cn(menuItemClasses, "ps-8", className)}
      {...props}
      onSelect={(event) => {
        play("select");
        onSelect?.(event);
      }}
    >
      <span className={indicatorSlot}>
        <MenubarPrimitive.ItemIndicator>
          <Circle aria-hidden="true" className="size-2 fill-current" />
        </MenubarPrimitive.ItemIndicator>
      </span>
      {children}
    </MenubarPrimitive.RadioItem>
  );
}

export interface MenubarLabelProps extends ComponentProps<typeof MenubarPrimitive.Label> {
  inset?: boolean;
}

/** A non-interactive heading for a group of items. */
export function MenubarLabel({ className, inset = false, ...props }: MenubarLabelProps) {
  return (
    <MenubarPrimitive.Label
      data-slot="menubar-label"
      className={cn(
        "px-2 py-1.5 text-xs font-medium text-muted-foreground",
        inset && "ps-8",
        className,
      )}
      {...props}
    />
  );
}

export function MenubarSeparator({
  className,
  ...props
}: ComponentProps<typeof MenubarPrimitive.Separator>) {
  return (
    <MenubarPrimitive.Separator
      data-slot="menubar-separator"
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  );
}

/**
 * Shows a keyboard shortcut next to an item. It is a visual hint only: register the shortcut
 * yourself, and hide it from assistive technology if it duplicates `aria-keyshortcuts`.
 */
export function MenubarShortcut({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="menubar-shortcut"
      className={cn(
        "ms-auto text-xs tracking-widest text-muted-foreground [unicode-bidi:plaintext]",
        className,
      )}
      {...props}
    />
  );
}

export interface MenubarSubTriggerProps extends ComponentProps<typeof MenubarPrimitive.SubTrigger> {
  inset?: boolean;
}

/**
 * Opens a submenu with the pointer, Enter, Space or the arrow key toward the submenu. Its
 * chevron points the other way in right-to-left.
 */
export function MenubarSubTrigger({
  className,
  inset = false,
  children,
  ...props
}: MenubarSubTriggerProps) {
  return (
    <MenubarPrimitive.SubTrigger
      data-slot="menubar-sub-trigger"
      className={cn(menuItemClasses, "data-[state=open]:bg-muted", inset && "ps-8", className)}
      {...props}
    >
      {children}
      <ChevronRight aria-hidden="true" className="ms-auto rtl:rotate-180" />
    </MenubarPrimitive.SubTrigger>
  );
}

export interface MenubarSubContentProps extends ComponentProps<typeof MenubarPrimitive.SubContent> {
  container?: ComponentProps<typeof MenubarPrimitive.Portal>["container"];
}

export function MenubarSubContent({ className, container, ...props }: MenubarSubContentProps) {
  return (
    <MenubarPrimitive.Portal container={usePortalContainer(container)}>
      <MenubarPrimitive.SubContent
        data-slot="menubar-sub-content"
        className={cn(menuContent, "origin-(--radix-menubar-content-transform-origin)", className)}
        {...props}
      />
    </MenubarPrimitive.Portal>
  );
}
