"use client";

import type { AsChildProps } from "@tibeb-ui/core";
import { useIsomorphicLayoutEffect } from "@tibeb-ui/hooks";
import { Drawer, DrawerContent, DrawerTitle } from "@tibeb-ui/overlays";
import { useSound } from "@tibeb-ui/sound";
import {
  Button,
  Input,
  Separator,
  useDirection,
  type ButtonProps,
  type InputProps,
  type SeparatorProps,
} from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { PanelLeft } from "lucide-react";
import { Slot } from "radix-ui";
import {
  createContext,
  use,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
} from "react";
import { ariaKeyShortcuts, useSidebarInternals } from "./context.js";

export type SidebarSide = "start" | "end";
export type SidebarVariant = "sidebar" | "floating" | "inset";
export type SidebarCollapsible = "offcanvas" | "icon" | "none";

const focusRing =
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

interface SidebarPanelContextValue {
  side: SidebarSide;
  collapsible: SidebarCollapsible;
  /** The sidebar is showing in the drawer on a narrow screen. */
  mobile: boolean;
}

const SidebarPanelContext = createContext<SidebarPanelContextValue | null>(null);

/** The `Sidebar` around this component, or null outside one. */
export function useSidebarPanel(): SidebarPanelContextValue | null {
  return use(SidebarPanelContext);
}

/** Every trigger that controls the sidebar with this id. */
function triggerFor(sidebarId: string): HTMLElement | undefined {
  return Array.from(document.querySelectorAll<HTMLElement>('[data-slot="sidebar-trigger"]')).find(
    (element) => element.getAttribute("aria-controls") === sidebarId,
  );
}

const iconWidths: Record<SidebarVariant, string> = {
  sidebar: "w-(--sidebar-width-icon)",
  // The panel inside keeps the icon width: add the padding around it and its border.
  floating: "w-[calc(var(--sidebar-width-icon)+1rem+2px)]",
  inset: "w-[calc(var(--sidebar-width-icon)+0.5rem)]",
};

export interface SidebarProps extends ComponentProps<"div"> {
  /** The edge it sits on: `"start"` is the left in left-to-right layouts and the right in right-to-left ones. */
  side?: SidebarSide;
  /** `"sidebar"` is flush with a border, `"floating"` a raised panel, `"inset"` sets the content on a raised panel beside it. */
  variant?: SidebarVariant;
  /** How it collapses on wide screens: slides away, shrinks to icons, or never. */
  collapsible?: SidebarCollapsible;
  /**
   * Names the sidebar, such as "Main" or the product name. With a label it is a navigation
   * landmark, and the drawer on narrow screens is titled with it.
   */
  label?: string;
  /** Accessible name of the drawer's close button on narrow screens. Defaults to "Close". */
  closeLabel?: string;
}

/**
 * The sidebar panel. On wide screens it sits beside `SidebarInset` and collapses by sliding away
 * (`collapsible="offcanvas"`) or shrinking to icons (`"icon"`). Below the `md` breakpoint it opens
 * from its edge in a drawer: focus moves into it, Escape or the close button closes it, following
 * a link inside closes it, and focus returns to what opened it. Sides are logical, so it mirrors
 * in right-to-left layouts. A collapsed off-canvas sidebar is hidden from the tab order and from
 * screen readers.
 *
 * @example
 * <Sidebar label="Main" collapsible="icon">
 *   <SidebarHeader>…</SidebarHeader>
 *   <SidebarContent>…</SidebarContent>
 *   <SidebarFooter>…</SidebarFooter>
 *   <SidebarRail />
 * </Sidebar>
 */
export function Sidebar({
  side = "start",
  variant = "sidebar",
  collapsible = "offcanvas",
  label,
  closeLabel = "Close",
  className,
  children,
  ...props
}: SidebarProps) {
  const { state, isMobile, openMobile, setOpenMobile, sidebarId, contained, drawerOpener } =
    useSidebarInternals();
  const direction = useDirection();
  const panelRef = useRef<HTMLDivElement>(null);
  // A named sidebar is a navigation landmark. Typed as a div: the attributes are the same.
  const Panel = (label ? "nav" : "div") as "div";
  const collapsed = state === "collapsed";
  const offcanvas = !isMobile && collapsed && collapsible === "offcanvas";
  const icon = collapsed && collapsible === "icon";

  // Collapsing with the shortcut while focus is inside would strand focus on a hidden link.
  useEffect(() => {
    if (offcanvas && panelRef.current?.contains(document.activeElement)) {
      triggerFor(sidebarId)?.focus();
    }
  }, [offcanvas, sidebarId]);

  const panelContext = useMemo(
    () => ({ side, collapsible, mobile: isMobile && collapsible !== "none" }),
    [side, collapsible, isMobile],
  );

  if (collapsible === "none") {
    return (
      <SidebarPanelContext value={panelContext}>
        <Panel
          id={sidebarId}
          aria-label={label}
          data-slot="sidebar"
          data-variant={variant}
          data-side={side}
          className={cn(
            "group/sidebar flex h-full w-(--sidebar-width) shrink-0 flex-col bg-background text-foreground",
            variant === "sidebar" && (side === "start" ? "border-e" : "border-s"),
            variant === "floating" && "rounded-lg border bg-surface shadow-sm",
            className,
          )}
          {...props}
        >
          {children}
        </Panel>
      </SidebarPanelContext>
    );
  }

  if (isMobile) {
    const closeOnLink = (event: MouseEvent<HTMLDivElement>) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      const link = (event.target as Element).closest("a[href]");
      if (link && link.getAttribute("target") !== "_blank") setOpenMobile(false);
    };
    return (
      <SidebarPanelContext value={panelContext}>
        <Drawer open={openMobile} onOpenChange={setOpenMobile}>
          <DrawerContent
            id={sidebarId}
            side={side}
            size="sm"
            // Portaled outside a right-to-left region, the drawer keeps its direction and edge.
            dir={direction}
            closeLabel={closeLabel}
            aria-describedby={undefined}
            className="w-72 max-w-[85%]"
            onClick={closeOnLink}
            // No dialog trigger opened it, so focus goes back to whatever did.
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              const opener = drawerOpener.current;
              if (opener?.isConnected) opener.focus();
              else triggerFor(sidebarId)?.focus();
            }}
          >
            <DrawerTitle className="sr-only">{label ?? "Sidebar"}</DrawerTitle>
            <Panel
              aria-label={label}
              data-slot="sidebar"
              data-mobile=""
              data-variant={variant}
              data-side={side}
              className={cn(
                "group/sidebar flex min-h-0 flex-1 flex-col text-foreground",
                className,
              )}
              {...props}
            >
              {children}
            </Panel>
          </DrawerContent>
        </Drawer>
      </SidebarPanelContext>
    );
  }

  return (
    <SidebarPanelContext value={panelContext}>
      <div
        data-slot="sidebar"
        data-state={state}
        data-collapsible={collapsed ? collapsible : undefined}
        data-variant={variant}
        data-side={side}
        className={cn(
          // Hidden until the first render on the client knows the screen is wide. Stacked above
          // the page, so the rail on its edge can be reached.
          "group/sidebar sticky top-0 z-10 hidden shrink-0 text-foreground md:block",
          contained ? "self-stretch" : "h-svh",
          "transition-[width] duration-200 ease-out motion-reduce:transition-none",
          offcanvas ? "w-0" : icon ? iconWidths[variant] : "w-(--sidebar-width)",
          side === "end" && "order-last",
          className,
        )}
        {...props}
      >
        <div
          data-slot="sidebar-container"
          className={cn(
            "absolute inset-y-0 flex",
            "transition-[left,right,width] duration-200 ease-out motion-reduce:transition-none",
            icon ? iconWidths[variant] : "w-(--sidebar-width)",
            side === "start"
              ? offcanvas
                ? "start-[calc(var(--sidebar-width)*-1)]"
                : "start-0"
              : offcanvas
                ? "end-[calc(var(--sidebar-width)*-1)]"
                : "end-0",
            variant !== "sidebar" && "p-2",
            variant === "inset" && (side === "start" ? "pe-0" : "ps-0"),
          )}
        >
          <Panel
            ref={panelRef}
            id={sidebarId}
            aria-label={label}
            data-slot="sidebar-inner"
            className={cn(
              "flex size-full min-w-0 flex-col overflow-hidden",
              variant === "sidebar" && [
                "bg-background",
                side === "start" ? "border-e" : "border-s",
              ],
              variant === "floating" && "rounded-lg border bg-surface shadow-sm",
              // Hidden once it has slid away, so its links leave the tab order and screen readers.
              "transition-[visibility] duration-200 motion-reduce:transition-none",
              offcanvas && "invisible",
            )}
          >
            {children}
          </Panel>
        </div>
      </div>
    </SidebarPanelContext>
  );
}

export interface SidebarTriggerProps extends Omit<ButtonProps, "size" | "asChild"> {
  /** The accessible name. Defaults to "Toggle sidebar". */
  label?: string;
  /** Replaces the default panel icon. */
  children?: ReactNode;
}

/**
 * The button that expands and collapses the sidebar, or opens the drawer on narrow screens.
 * It reports the state with `aria-expanded`, points at the sidebar with `aria-controls` and
 * announces the keyboard shortcut with `aria-keyshortcuts`. Usually placed in the header of
 * `SidebarInset`.
 *
 * @example
 * <SidebarTrigger className="-ms-1" />
 */
export function SidebarTrigger({
  label = "Toggle sidebar",
  variant = "ghost",
  onClick,
  className,
  children,
  ...props
}: SidebarTriggerProps) {
  const { toggleSidebar, isMobile, open, openMobile, sidebarId, shortcut } = useSidebarInternals();
  return (
    <Button
      data-slot="sidebar-trigger"
      variant={variant}
      size="icon-sm"
      aria-label={label}
      aria-expanded={isMobile ? openMobile : open}
      aria-controls={sidebarId}
      aria-haspopup={isMobile ? "dialog" : undefined}
      aria-keyshortcuts={shortcut ? ariaKeyShortcuts(shortcut) : undefined}
      // The drawer has its own sound; collapsing on a wide screen taps.
      sound={isMobile ? false : "tap"}
      // Expanded is its resting state, so it is not drawn pressed like a menu button.
      className={cn("aria-expanded:bg-transparent aria-expanded:hover:bg-muted", className)}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) toggleSidebar();
      }}
      {...props}
    >
      {children ?? <PanelLeft aria-hidden="true" className="rtl:-scale-x-100" />}
    </Button>
  );
}

export interface SidebarRailProps extends ComponentProps<"button"> {
  /** The accessible name. Defaults to "Toggle sidebar". */
  label?: string;
}

/**
 * A thin strip along the sidebar's inner edge that toggles it with a click, for pointer users.
 * It stays reachable while an off-canvas sidebar is hidden. It is left out of the tab order,
 * because `SidebarTrigger` and the shortcut do the same from the keyboard.
 *
 * @example
 * <Sidebar>
 *   …
 *   <SidebarRail />
 * </Sidebar>
 */
export function SidebarRail({
  label = "Toggle sidebar",
  onClick,
  className,
  ...props
}: SidebarRailProps) {
  const { toggleSidebar } = useSidebarInternals();
  const panel = useSidebarPanel();
  const { play } = useSound();
  if (!panel || panel.mobile || panel.collapsible === "none") return null;
  return (
    <button
      type="button"
      data-slot="sidebar-rail"
      aria-label={label}
      title={label}
      tabIndex={-1}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        play("tap");
        toggleSidebar();
      }}
      className={cn(
        // Visible even inside a hidden off-canvas panel, to bring it back.
        "visible absolute inset-y-0 z-20 hidden w-4 cursor-ew-resize outline-none sm:block",
        "after:absolute after:inset-y-0 after:start-[calc(50%-1px)] after:w-0.5 after:transition-colors after:duration-150 hover:after:bg-border motion-reduce:after:transition-none",
        panel.side === "start"
          ? "end-0 translate-x-1/2 rtl:-translate-x-1/2"
          : "start-0 -translate-x-1/2 rtl:translate-x-1/2",
        className,
      )}
      {...props}
    />
  );
}

export interface SidebarInsetProps extends ComponentProps<"main"> {
  /** Render a `<main>` landmark. Turn it off when the layout sits inside another page's main content. Defaults to true. */
  landmark?: boolean;
}

/**
 * The page beside the sidebar: a `<main>` landmark that takes the remaining width. With the
 * `inset` variant it is raised on a rounded panel; in a `contained` provider it scrolls on its own.
 *
 * @example
 * <SidebarInset>
 *   <header className="flex h-14 items-center gap-2 border-b px-4"><SidebarTrigger /></header>
 *   <div className="p-4">…</div>
 * </SidebarInset>
 */
export function SidebarInset({ landmark = true, className, ...props }: SidebarInsetProps) {
  const Comp = (landmark ? "main" : "div") as "main";
  return (
    <Comp
      data-slot="sidebar-inset"
      className={cn(
        "relative flex w-full min-w-0 flex-1 flex-col bg-background",
        "group-data-contained/sidebar-wrapper:overflow-y-auto",
        "md:group-has-[[data-slot=sidebar][data-variant=inset]]/sidebar-wrapper:m-2 md:group-has-[[data-slot=sidebar][data-variant=inset]]/sidebar-wrapper:rounded-xl md:group-has-[[data-slot=sidebar][data-variant=inset]]/sidebar-wrapper:border md:group-has-[[data-slot=sidebar][data-variant=inset]]/sidebar-wrapper:shadow-sm",
        className,
      )}
      {...props}
    />
  );
}

/** The top of the sidebar, for a brand, team switcher or search. It never scrolls. */
export function SidebarHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-header"
      className={cn(
        "flex flex-col gap-2 p-2",
        // In the drawer, leave room for its close button.
        "group-data-mobile/sidebar:pe-12",
        className,
      )}
      {...props}
    />
  );
}

/** The bottom of the sidebar, for the user menu or help links. It never scrolls. */
export function SidebarFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-footer"
      className={cn("flex flex-col gap-2 p-2", className)}
      {...props}
    />
  );
}

/** The scrolling middle of the sidebar, holding its groups. */
export function SidebarContent({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-content"
      className={cn(
        "flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain",
        "group-data-[collapsible=icon]/sidebar:overflow-hidden",
        className,
      )}
      {...props}
    />
  );
}

/** A thin line between parts of the sidebar. */
export function SidebarSeparator({ className, ...props }: SeparatorProps) {
  return (
    <Separator
      data-slot="sidebar-separator"
      className={cn("mx-2 data-[orientation=horizontal]:w-auto", className)}
      {...props}
    />
  );
}

/**
 * A compact text field for the sidebar, such as a filter for its links. Name it with
 * `aria-label` or a label. It hides while the sidebar shows icons only.
 */
export function SidebarInput({ className, ...props }: InputProps) {
  return (
    <Input
      data-slot="sidebar-input"
      size="sm"
      className={cn(
        "bg-background shadow-none group-data-[collapsible=icon]/sidebar:hidden",
        className,
      )}
      {...props}
    />
  );
}

interface SidebarGroupContextValue {
  setLabelledBy: (id: string | null) => void;
  labelId: string;
}

const SidebarGroupContext = createContext<SidebarGroupContextValue | null>(null);

/**
 * A section of the sidebar. With a `SidebarGroupLabel` it becomes a group named by that label,
 * so screen readers announce "Projects, group" on entering it.
 *
 * @example
 * <SidebarGroup>
 *   <SidebarGroupLabel>Projects</SidebarGroupLabel>
 *   <SidebarGroupContent><SidebarMenu>…</SidebarMenu></SidebarGroupContent>
 * </SidebarGroup>
 */
export function SidebarGroup({ className, children, ...props }: ComponentProps<"div">) {
  const labelId = useId();
  const [labelledBy, setLabelledBy] = useState<string | null>(null);
  const context = useMemo(() => ({ labelId, setLabelledBy }), [labelId]);
  return (
    <SidebarGroupContext value={context}>
      <div
        data-slot="sidebar-group"
        role={labelledBy ? "group" : undefined}
        aria-labelledby={labelledBy ?? undefined}
        className={cn("relative flex w-full min-w-0 flex-col p-2", className)}
        {...props}
      >
        {children}
      </div>
    </SidebarGroupContext>
  );
}

export interface SidebarGroupLabelProps extends ComponentProps<"div">, AsChildProps {}

/**
 * The heading of a `SidebarGroup`, which it names. Pass `asChild` to make it a
 * `CollapsibleTrigger` that folds the group. It fades out, still naming the group, while the
 * sidebar shows icons only.
 */
export function SidebarGroupLabel({
  asChild = false,
  id,
  className,
  ...props
}: SidebarGroupLabelProps) {
  const group = use(SidebarGroupContext);
  const labelId = id ?? group?.labelId;
  useIsomorphicLayoutEffect(() => {
    if (!group || !labelId) return;
    group.setLabelledBy(labelId);
    return () => group.setLabelledBy(null);
  }, [group, labelId]);
  const Comp = asChild ? Slot.Root : "div";
  return (
    <Comp
      data-slot="sidebar-group-label"
      id={labelId}
      className={cn(
        "flex h-8 w-full shrink-0 items-center gap-1 rounded-md px-2.5 text-start text-xs font-medium text-muted-foreground",
        "[&>svg]:size-3.5 [&>svg]:shrink-0",
        focusRing,
        "transition-[margin,opacity,visibility] duration-200 ease-out motion-reduce:transition-none",
        "group-data-[collapsible=icon]/sidebar:invisible group-data-[collapsible=icon]/sidebar:-mt-8 group-data-[collapsible=icon]/sidebar:opacity-0",
        className,
      )}
      {...props}
    />
  );
}

export interface SidebarGroupActionProps extends ComponentProps<"button">, AsChildProps {}

/**
 * A small icon button beside a group's label, such as "Add project". It needs an `aria-label`.
 * It hides while the sidebar shows icons only.
 */
export function SidebarGroupAction({
  asChild = false,
  className,
  ...props
}: SidebarGroupActionProps) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      data-slot="sidebar-group-action"
      {...(asChild ? {} : { type: "button" as const })}
      className={cn(
        "absolute end-3 top-3 grid size-6 place-items-center rounded-md text-muted-foreground",
        "transition-colors duration-150 hover:bg-muted hover:text-foreground motion-reduce:transition-none",
        "[&>svg]:size-4 [&>svg]:shrink-0",
        // A larger touch target on narrow screens.
        "after:absolute after:-inset-2 md:after:hidden",
        focusRing,
        "group-data-[collapsible=icon]/sidebar:hidden",
        className,
      )}
      {...props}
    />
  );
}

/** Wraps the menu of a `SidebarGroup`. */
export function SidebarGroupContent({ className, ...props }: ComponentProps<"div">) {
  return (
    <div data-slot="sidebar-group-content" className={cn("w-full text-sm", className)} {...props} />
  );
}
