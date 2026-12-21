"use client";

import type { AsChildProps } from "@tibeb-ui/core";
import {
  badgeVariants,
  Skeleton,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  useDirection,
} from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { Slot } from "radix-ui";
import { useId, useState, type ComponentProps, type CSSProperties } from "react";
import { useSidebarInternals } from "./context.js";
import { useSidebarPanel } from "./sidebar.js";

const focusRing =
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

/** A list of links and actions in the sidebar. */
export function SidebarMenu({ className, ...props }: ComponentProps<"ul">) {
  return (
    <ul
      data-slot="sidebar-menu"
      className={cn("flex w-full min-w-0 flex-col gap-0.5", className)}
      {...props}
    />
  );
}

/** One entry of a `SidebarMenu`: a button, with optional action, badge and sub-menu. */
export function SidebarMenuItem({ className, ...props }: ComponentProps<"li">) {
  return (
    <li
      data-slot="sidebar-menu-item"
      className={cn("group/menu-item relative", className)}
      {...props}
    />
  );
}

// The same rows as the dashboard shell's navigation, so both look alike.
const menuButtonBase = cn(
  "peer/menu-button relative flex w-full min-w-0 items-center gap-2.5 overflow-hidden rounded-md px-2.5 py-1.5 text-start text-sm text-muted-foreground",
  "transition-[width,height,padding,color,background-color] duration-150 ease-out hover:bg-muted hover:text-foreground motion-reduce:transition-none",
  focusRing,
  "aria-[current=page]:bg-primary-soft aria-[current=page]:font-medium aria-[current=page]:text-primary-emphasis",
  // Windows High Contrast drops the fill: outline the current page instead.
  "forced-colors:aria-[current=page]:outline-1 forced-colors:aria-[current=page]:-outline-offset-1 forced-colors:aria-[current=page]:outline-solid",
  "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
  // Room for a SidebarMenuAction or SidebarMenuBadge pinned to the end of the row.
  "group-has-[>[data-slot=sidebar-menu-action]]/menu-item:pe-9 group-has-[>[data-slot=sidebar-menu-badge]]/menu-item:pe-12",
  // Icons only: a square that shows the first child, the icon. The text stays for screen readers.
  "group-data-[collapsible=icon]/sidebar:mx-auto group-data-[collapsible=icon]/sidebar:size-10 group-data-[collapsible=icon]/sidebar:p-3",
  "group-data-[collapsible=icon]/sidebar:[&>:not(:first-child):not([data-slot=sidebar-menu-badge])]:sr-only",
  "[&_svg]:size-4 [&_svg]:shrink-0",
  // The label, the last span or the one before a badge, shortens with an ellipsis.
  "[&>span:last-child]:truncate [&>span:has(+[data-slot=sidebar-menu-badge])]:truncate",
);

const menuButtonVariants = {
  default: "",
  outline: "bg-surface shadow-xs ring-1 ring-border hover:bg-muted",
} as const;

const menuButtonSizes = {
  sm: "min-h-control-sm text-xs",
  md: "min-h-control-md",
  // Two lines, such as a team or a person with a detail; in icon mode the avatar fills the square.
  lg: "min-h-control-lg py-2 group-data-[collapsible=icon]/sidebar:p-1",
} as const;

export type SidebarMenuButtonVariant = keyof typeof menuButtonVariants;
export type SidebarMenuButtonSize = keyof typeof menuButtonSizes;

/** The classes of a `SidebarMenuButton`, for other elements that should look like one. */
export function sidebarMenuButtonVariants({
  variant = "default",
  size = "md",
}: { variant?: SidebarMenuButtonVariant; size?: SidebarMenuButtonSize } = {}): string {
  return cn(menuButtonBase, menuButtonVariants[variant], menuButtonSizes[size]);
}

type TooltipContentProps = ComponentProps<typeof TooltipContent>;

export interface SidebarMenuButtonProps extends ComponentProps<"button">, AsChildProps {
  /** `"outline"` draws a raised row, for an action such as "New shipment". Defaults to "default". */
  variant?: SidebarMenuButtonVariant;
  /** Row height: `"lg"` fits two lines, such as a team switcher or user menu. Defaults to "md". */
  size?: SidebarMenuButtonSize;
  /** Marks the current page: sets `aria-current="page"` and the highlighted style. */
  isActive?: boolean;
  /**
   * A tooltip shown while the sidebar is collapsed to icons, usually the item's label. A string,
   * or props for `TooltipContent`.
   */
  tooltip?: string | TooltipContentProps;
}

/**
 * A row of a `SidebarMenu`: a button, or with `asChild` your router's link. Put an icon first and
 * the label in a `<span>`. While the sidebar shows icons only, it shrinks to the icon, keeps the
 * label as its accessible name and shows `tooltip` on hover and focus.
 *
 * @example
 * <SidebarMenuButton asChild isActive tooltip="Shipments">
 *   <a href="/shipments"><Package aria-hidden="true" /><span>Shipments</span></a>
 * </SidebarMenuButton>
 */
export function SidebarMenuButton({
  asChild = false,
  isActive = false,
  variant,
  size,
  tooltip,
  className,
  ...props
}: SidebarMenuButtonProps) {
  const { state, isMobile } = useSidebarInternals();
  const panel = useSidebarPanel();
  const direction = useDirection();
  const [tooltipOpen, setTooltipOpen] = useState(false);
  const Comp = asChild ? Slot.Root : "button";
  const button = (
    <Comp
      data-slot="sidebar-menu-button"
      data-size={size ?? "md"}
      data-active={isActive ? "" : undefined}
      aria-current={isActive ? "page" : undefined}
      {...(asChild ? {} : { type: "button" as const })}
      className={cn(sidebarMenuButtonVariants({ variant, size }), className)}
      {...props}
    />
  );
  if (!tooltip) return button;

  const content = typeof tooltip === "string" ? { children: tooltip } : tooltip;
  const showTooltip =
    state === "collapsed" && !isMobile && panel?.collapsible === "icon" && !panel.mobile;
  // Beside the sidebar, towards the page.
  const towardsEnd = (panel?.side ?? "start") === "start";
  const side = towardsEnd === (direction === "ltr") ? "right" : "left";
  return (
    // One structure in both states, so collapsing never remounts the button and focus stays.
    <Tooltip open={showTooltip && tooltipOpen} onOpenChange={setTooltipOpen}>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent side={side} align="center" {...content} />
    </Tooltip>
  );
}

export interface SidebarMenuActionProps extends ComponentProps<"button">, AsChildProps {
  /** Show only while the item is hovered or focused, or its menu is open (always on touch screens). */
  showOnHover?: boolean;
}

/**
 * A small icon button at the end of a menu item, such as "More" opening a `DropdownMenu`. It
 * needs an `aria-label`. It hides while the sidebar shows icons only.
 */
export function SidebarMenuAction({
  asChild = false,
  showOnHover = false,
  className,
  ...props
}: SidebarMenuActionProps) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      data-slot="sidebar-menu-action"
      {...(asChild ? {} : { type: "button" as const })}
      className={cn(
        "absolute end-1 top-[calc(var(--tb-control-md,2.25rem)/2-0.75rem)] grid size-6 place-items-center rounded-md text-muted-foreground",
        "transition-[color,background-color,opacity] duration-150 hover:bg-muted hover:text-foreground motion-reduce:transition-none",
        "peer-data-[size=sm]/menu-button:top-[calc(var(--tb-control-sm,2rem)/2-0.75rem)] peer-data-[size=lg]/menu-button:top-[calc(50%-0.75rem)]",
        "peer-aria-[current=page]/menu-button:text-primary-emphasis",
        "[&>svg]:size-4 [&>svg]:shrink-0",
        "after:absolute after:-inset-2 md:after:hidden",
        focusRing,
        "group-data-[collapsible=icon]/sidebar:hidden",
        showOnHover &&
          "aria-expanded:opacity-100 group-focus-within/menu-item:opacity-100 group-hover/menu-item:opacity-100 data-[state=open]:opacity-100 md:opacity-0",
        className,
      )}
      {...props}
    />
  );
}

const badgeTones = {
  primary: "in-data-[slot=sidebar-menu-button]:group-data-[collapsible=icon]/sidebar:bg-primary",
  neutral:
    "in-data-[slot=sidebar-menu-button]:group-data-[collapsible=icon]/sidebar:bg-muted-foreground",
  success: "in-data-[slot=sidebar-menu-button]:group-data-[collapsible=icon]/sidebar:bg-success",
  warning: "in-data-[slot=sidebar-menu-button]:group-data-[collapsible=icon]/sidebar:bg-warning",
  destructive:
    "in-data-[slot=sidebar-menu-button]:group-data-[collapsible=icon]/sidebar:bg-destructive",
  info: "in-data-[slot=sidebar-menu-button]:group-data-[collapsible=icon]/sidebar:bg-info",
} as const;

export interface SidebarMenuBadgeProps extends ComponentProps<"span"> {
  /** Color. Defaults to "primary", like the dashboard shell's badges. */
  tone?: keyof typeof badgeTones;
  /**
   * What the value means, read by screen readers instead of the bare number: "12 waiting for
   * review" for a badge showing 12.
   */
  label?: string;
}

/**
 * A count or status at the end of a menu item. Put it inside `SidebarMenuButton` so it is part of
 * the item's accessible name; there it turns into a dot while the sidebar shows icons only. As a
 * sibling of the button it is pinned to the end of the row and hides with the labels. It also fits
 * inside a `SidebarMenuSubButton`.
 *
 * @example
 * <SidebarMenuButton>
 *   <Inbox aria-hidden="true" />
 *   <span>Inbox</span>
 *   <SidebarMenuBadge label="3 unread">3</SidebarMenuBadge>
 * </SidebarMenuButton>
 */
export function SidebarMenuBadge({
  tone = "primary",
  label,
  className,
  children,
  ...props
}: SidebarMenuBadgeProps) {
  return (
    <span
      data-slot="sidebar-menu-badge"
      className={cn(
        badgeVariants({ tone, appearance: "soft", size: "sm" }),
        "pointer-events-none tabular-nums select-none",
        // Beside the button: pinned to the end of the row.
        "absolute end-1.5 top-[calc(var(--tb-control-md,2.25rem)/2-0.625rem)] group-data-[collapsible=icon]/sidebar:hidden",
        "peer-data-[size=sm]/menu-button:top-[calc(var(--tb-control-sm,2rem)/2-0.625rem)] peer-data-[size=lg]/menu-button:top-[calc(50%-0.625rem)]",
        // Inside the button: the last item of the row, and a dot on the icon when collapsed.
        "in-data-[slot=sidebar-menu-button]:static in-data-[slot=sidebar-menu-button]:ms-auto in-data-[slot=sidebar-menu-sub-button]:static in-data-[slot=sidebar-menu-sub-button]:ms-auto",
        "in-data-[slot=sidebar-menu-button]:group-data-[collapsible=icon]/sidebar:absolute in-data-[slot=sidebar-menu-button]:group-data-[collapsible=icon]/sidebar:end-1.5 in-data-[slot=sidebar-menu-button]:group-data-[collapsible=icon]/sidebar:top-1.5 in-data-[slot=sidebar-menu-button]:group-data-[collapsible=icon]/sidebar:flex in-data-[slot=sidebar-menu-button]:group-data-[collapsible=icon]/sidebar:size-2 in-data-[slot=sidebar-menu-button]:group-data-[collapsible=icon]/sidebar:p-0 in-data-[slot=sidebar-menu-button]:group-data-[collapsible=icon]/sidebar:text-[0px] in-data-[slot=sidebar-menu-button]:group-data-[collapsible=icon]/sidebar:ring-2 in-data-[slot=sidebar-menu-button]:group-data-[collapsible=icon]/sidebar:ring-background",
        badgeTones[tone],
        className,
      )}
      {...props}
    >
      {label ? (
        <>
          <span aria-hidden="true">{children}</span>
          <span className="sr-only">, {label}</span>
        </>
      ) : (
        children
      )}
    </span>
  );
}

/**
 * A nested list under a menu item, usually inside a `Collapsible`. It hides while the sidebar
 * shows icons only.
 */
export function SidebarMenuSub({ className, ...props }: ComponentProps<"ul">) {
  return (
    <ul
      data-slot="sidebar-menu-sub"
      className={cn(
        "ms-4 mt-0.5 flex min-w-0 flex-col gap-0.5 border-s ps-2",
        "group-data-[collapsible=icon]/sidebar:hidden",
        className,
      )}
      {...props}
    />
  );
}

/** One entry of a `SidebarMenuSub`. */
export function SidebarMenuSubItem({ className, ...props }: ComponentProps<"li">) {
  return (
    <li
      data-slot="sidebar-menu-sub-item"
      className={cn("group/menu-sub-item relative", className)}
      {...props}
    />
  );
}

export interface SidebarMenuSubButtonProps extends ComponentProps<"a">, AsChildProps {
  /** Marks the current page: sets `aria-current="page"` and the highlighted style. */
  isActive?: boolean;
  /** Defaults to "md", the height of the menu's own rows. */
  size?: "sm" | "md";
}

/**
 * A link in a `SidebarMenuSub`. Renders an `<a>`; pass `asChild` for your router's link.
 *
 * @example
 * <SidebarMenuSubButton href="/shipments/delayed" isActive>Delayed</SidebarMenuSubButton>
 */
export function SidebarMenuSubButton({
  asChild = false,
  isActive = false,
  size = "md",
  className,
  ...props
}: SidebarMenuSubButtonProps) {
  const Comp = asChild ? Slot.Root : "a";
  return (
    <Comp
      data-slot="sidebar-menu-sub-button"
      data-size={size}
      data-active={isActive ? "" : undefined}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "flex w-full min-w-0 items-center gap-2.5 overflow-hidden rounded-md px-2.5 py-1.5 text-start text-muted-foreground",
        "transition-colors duration-150 hover:bg-muted hover:text-foreground motion-reduce:transition-none",
        focusRing,
        "aria-[current=page]:bg-primary-soft aria-[current=page]:font-medium aria-[current=page]:text-primary-emphasis",
        "forced-colors:aria-[current=page]:outline-1 forced-colors:aria-[current=page]:-outline-offset-1 forced-colors:aria-[current=page]:outline-solid",
        "aria-disabled:pointer-events-none aria-disabled:opacity-50",
        "[&_svg]:size-4 [&_svg]:shrink-0 [&>span:last-child]:truncate [&>span:has(+[data-slot=sidebar-menu-badge])]:truncate",
        size === "sm" ? "min-h-control-sm text-xs" : "min-h-control-md text-sm",
        className,
      )}
      {...props}
    />
  );
}

export interface SidebarMenuSkeletonProps extends ComponentProps<"div"> {
  /** Include a square for the icon. */
  showIcon?: boolean;
}

/** A placeholder row while menu items load. Mark the loading menu with `aria-busy`. */
export function SidebarMenuSkeleton({
  showIcon = false,
  className,
  ...props
}: SidebarMenuSkeletonProps) {
  // A steady width between 50% and 90% per row, so a list of placeholders looks like text.
  const id = useId();
  const width = `${50 + (Array.from(id).reduce((sum, char) => sum + char.charCodeAt(0), 0) % 41)}%`;
  return (
    <div
      data-slot="sidebar-menu-skeleton"
      aria-hidden="true"
      className={cn(
        "flex min-h-control-md items-center gap-2.5 rounded-md px-2.5",
        "group-data-[collapsible=icon]/sidebar:mx-auto group-data-[collapsible=icon]/sidebar:size-10 group-data-[collapsible=icon]/sidebar:justify-center group-data-[collapsible=icon]/sidebar:px-0",
        className,
      )}
      {...props}
    >
      {showIcon ? <Skeleton className="size-4 shrink-0 rounded-md" /> : null}
      <Skeleton
        className="h-4 max-w-(--skeleton-width) flex-1 group-data-[collapsible=icon]/sidebar:hidden"
        style={{ "--skeleton-width": width } as CSSProperties}
      />
    </div>
  );
}
