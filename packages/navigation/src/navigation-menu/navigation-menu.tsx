"use client";

import { cn } from "@tibeb-ui/utils";
import { cva } from "class-variance-authority";
import { ChevronDown } from "lucide-react";
import { NavigationMenu as NavigationMenuPrimitive } from "radix-ui";
import type { ComponentProps } from "react";

export interface NavigationMenuProps extends ComponentProps<typeof NavigationMenuPrimitive.Root> {
  /**
   * Open every panel in one shared box under the list, which resizes between panels. Set to
   * false to open each panel under its own trigger instead. Defaults to true.
   */
  viewport?: boolean;
}

/**
 * Site navigation with panels of links: a row of links and triggers, where a trigger opens a
 * panel that can hold a whole grid of destinations (a "mega menu"). It renders a `<nav>`, so
 * give it an `aria-label` that tells it apart from other navigation on the page ("Main",
 * "Products"). Panels open on hover and with Enter or Space; Tab moves into the open panel and
 * Escape closes it.
 *
 * @example
 * <NavigationMenu aria-label="Main">
 *   <NavigationMenuList>
 *     <NavigationMenuItem>
 *       <NavigationMenuTrigger>Loans</NavigationMenuTrigger>
 *       <NavigationMenuContent>…</NavigationMenuContent>
 *     </NavigationMenuItem>
 *     <NavigationMenuItem>
 *       <NavigationMenuLink href="/branches">Branches</NavigationMenuLink>
 *     </NavigationMenuItem>
 *   </NavigationMenuList>
 * </NavigationMenu>
 */
export function NavigationMenu({
  className,
  children,
  viewport = true,
  ...props
}: NavigationMenuProps) {
  return (
    <NavigationMenuPrimitive.Root
      data-slot="navigation-menu"
      data-viewport={viewport}
      className={cn(
        "group/navigation-menu relative flex max-w-max flex-1 items-center justify-center",
        className,
      )}
      {...props}
    >
      {children}
      {viewport ? <NavigationMenuViewport /> : null}
    </NavigationMenuPrimitive.Root>
  );
}

export function NavigationMenuList({
  className,
  ...props
}: ComponentProps<typeof NavigationMenuPrimitive.List>) {
  return (
    <NavigationMenuPrimitive.List
      data-slot="navigation-menu-list"
      className={cn("flex flex-1 list-none flex-wrap items-center justify-center gap-1", className)}
      {...props}
    />
  );
}

export function NavigationMenuItem({
  className,
  ...props
}: ComponentProps<typeof NavigationMenuPrimitive.Item>) {
  return (
    <NavigationMenuPrimitive.Item
      data-slot="navigation-menu-item"
      // Only panels without the shared viewport are placed against their item. Otherwise the
      // item must not be positioned: the indicator is placed from the trigger's offsetLeft.
      className={cn("group-data-[viewport=false]/navigation-menu:relative", className)}
      {...props}
    />
  );
}

/** The look of a top-level trigger. Use it on top-level links so the row lines up. */
export const navigationMenuTriggerStyle = cva([
  "inline-flex h-control-md w-max items-center justify-center gap-1 rounded-md px-3 text-sm font-medium text-foreground",
  "transition-colors duration-150 motion-reduce:transition-none",
  "hover:bg-muted data-[state=open]:bg-muted data-active:text-primary-emphasis",
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  "disabled:pointer-events-none disabled:opacity-50",
]);

/** Opens its item's panel. The chevron turns while the panel is open. */
export function NavigationMenuTrigger({
  className,
  children,
  ...props
}: ComponentProps<typeof NavigationMenuPrimitive.Trigger>) {
  return (
    <NavigationMenuPrimitive.Trigger
      data-slot="navigation-menu-trigger"
      className={cn(navigationMenuTriggerStyle(), "group", className)}
      {...props}
    >
      {children}
      <ChevronDown
        aria-hidden="true"
        className="size-3.5 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180 motion-reduce:transition-none"
      />
    </NavigationMenuPrimitive.Trigger>
  );
}

/** The panel of an item. Lay out links inside it with a grid. */
export function NavigationMenuContent({
  className,
  ...props
}: ComponentProps<typeof NavigationMenuPrimitive.Content>) {
  return (
    <NavigationMenuPrimitive.Content
      data-slot="navigation-menu-content"
      className={cn(
        "top-0 left-0 w-full p-2 sm:absolute sm:w-auto",
        "data-[motion^=from-]:animate-fade-in data-[motion^=to-]:animate-fade-out motion-reduce:animate-none",
        // Without the shared viewport, each panel is its own floating surface.
        "group-data-[viewport=false]/navigation-menu:top-full group-data-[viewport=false]/navigation-menu:mt-1.5 group-data-[viewport=false]/navigation-menu:rounded-md group-data-[viewport=false]/navigation-menu:border group-data-[viewport=false]/navigation-menu:bg-surface group-data-[viewport=false]/navigation-menu:text-surface-foreground group-data-[viewport=false]/navigation-menu:shadow-lg",
        className,
      )}
      {...props}
    />
  );
}

/** The shared box that panels open in. NavigationMenu renders it unless `viewport` is false. */
export function NavigationMenuViewport({
  className,
  ...props
}: ComponentProps<typeof NavigationMenuPrimitive.Viewport>) {
  return (
    <div className="absolute top-full left-0 isolate z-50 flex justify-center">
      <NavigationMenuPrimitive.Viewport
        data-slot="navigation-menu-viewport"
        className={cn(
          "relative mt-1.5 h-(--radix-navigation-menu-viewport-height) w-full overflow-hidden",
          "rounded-md border bg-surface text-surface-foreground shadow-lg backdrop-surface",
          "origin-top sm:w-(--radix-navigation-menu-viewport-width)",
          "transition-[width,height] duration-200 motion-reduce:transition-none",
          "data-[state=open]:animate-scale-in data-[state=closed]:animate-scale-out motion-reduce:animate-none",
          className,
        )}
        {...props}
      />
    </div>
  );
}

export interface NavigationMenuLinkProps extends ComponentProps<
  typeof NavigationMenuPrimitive.Link
> {
  /** Marks the link of the current page: sets `aria-current="page"` and the active style. */
  active?: boolean;
}

/**
 * A link in the menu, at the top level or in a panel. Pass `asChild` to render your router's
 * link. Choosing a link closes the menu.
 */
export function NavigationMenuLink({ className, ...props }: NavigationMenuLinkProps) {
  return (
    <NavigationMenuPrimitive.Link
      data-slot="navigation-menu-link"
      className={cn(
        "flex flex-col gap-1 rounded-sm p-2 text-sm text-foreground",
        "transition-colors duration-150 motion-reduce:transition-none hover:bg-muted",
        "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
        "data-active:bg-primary-soft data-active:text-primary-emphasis",
        "[&_svg:not([class*='size-'])]:size-4 [&_svg]:text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

/** An arrow under the open trigger, pointing at its panel. */
export function NavigationMenuIndicator({
  className,
  ...props
}: ComponentProps<typeof NavigationMenuPrimitive.Indicator>) {
  return (
    <NavigationMenuPrimitive.Indicator
      data-slot="navigation-menu-indicator"
      className={cn(
        "top-full z-[1] flex h-1.5 items-end justify-center overflow-hidden",
        "data-[state=visible]:animate-fade-in data-[state=hidden]:animate-fade-out motion-reduce:animate-none",
        className,
      )}
      {...props}
    >
      <div className="relative top-[60%] size-2 rotate-45 rounded-tl-sm border-s border-t bg-surface" />
    </NavigationMenuPrimitive.Indicator>
  );
}
