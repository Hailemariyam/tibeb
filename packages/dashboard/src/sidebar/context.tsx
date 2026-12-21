"use client";

import { useKeyboardShortcut, useMediaQuery } from "@tibeb-ui/hooks";
import { cn } from "@tibeb-ui/utils";
import {
  createContext,
  use,
  useCallback,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type RefObject,
} from "react";
import { isEditableTarget } from "../internal/editable.js";
import {
  readStoredCollapse,
  subscribeStoredCollapse,
  writeStoredCollapse,
} from "../internal/stored-collapse.js";

/** Below Tailwind's `md` breakpoint (48rem) the sidebar becomes a drawer. */
const MOBILE_QUERY = "(max-width: 767px)";

export type SidebarState = "expanded" | "collapsed";

type OpenUpdate = boolean | ((open: boolean) => boolean);

export interface SidebarContextValue {
  /** `"expanded"` or `"collapsed"` on wide screens, for labels and styling. */
  state: SidebarState;
  /** Whether the sidebar is expanded on wide screens. */
  open: boolean;
  setOpen: (open: OpenUpdate) => void;
  /** Whether the drawer is open on narrow screens. */
  openMobile: boolean;
  setOpenMobile: (open: OpenUpdate) => void;
  /** True below the `md` breakpoint (48rem), where the sidebar opens as a drawer. */
  isMobile: boolean;
  /** Expands or collapses the sidebar; on narrow screens, opens or closes the drawer. */
  toggleSidebar: () => void;
}

export interface SidebarInternals extends SidebarContextValue {
  /** Id of the sidebar panel, for the trigger's `aria-controls`. */
  sidebarId: string;
  shortcut: string | false;
  contained: boolean;
  /** What had focus when the drawer opened, to return focus to when it closes. */
  drawerOpener: RefObject<HTMLElement | null>;
}

const SidebarContext = createContext<SidebarInternals | null>(null);
SidebarContext.displayName = "SidebarContext";

export function useSidebarInternals(): SidebarInternals {
  const value = use(SidebarContext);
  if (!value) throw new Error("[tibeb] Sidebar parts must be used within <SidebarProvider>.");
  return value;
}

/**
 * The state of the sidebar around this component: expanded or collapsed, the drawer on narrow
 * screens, and setters to change them. Throws outside a `SidebarProvider`.
 *
 * @example
 * const { state, toggleSidebar } = useSidebar();
 */
export function useSidebar(): SidebarContextValue {
  return useSidebarInternals();
}

/** "mod+b" → "Control+B Meta+B", the form `aria-keyshortcuts` expects. */
export function ariaKeyShortcuts(shortcut: string): string {
  const parts = shortcut.toLowerCase().split("+");
  const key = parts.pop() ?? "";
  const named = key.length === 1 ? key.toUpperCase() : key.charAt(0).toUpperCase() + key.slice(1);
  const modifiers = (mod: "Control" | "Meta") =>
    parts.map((part) =>
      part === "mod"
        ? mod
        : part === "ctrl"
          ? "Control"
          : part === "meta" || part === "cmd"
            ? "Meta"
            : part === "alt" || part === "option"
              ? "Alt"
              : "Shift",
    );
  const variants = parts.includes("mod") ? (["Control", "Meta"] as const) : (["Control"] as const);
  return variants.map((mod) => [...modifiers(mod), named].join("+")).join(" ");
}

export interface SidebarProviderProps extends ComponentProps<"div"> {
  /** Start expanded on wide screens. Defaults to true. */
  defaultOpen?: boolean;
  /** Controlled expanded state on wide screens. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /**
   * Remember the expanded or collapsed state in localStorage under this key, across visits and
   * tabs. Leave it out to start from `defaultOpen` every time. Ignored when `open` is controlled.
   */
  storageKey?: string;
  /** The shortcut that toggles the sidebar, or `false` for none. Defaults to `"mod+b"` (Ctrl/⌘+B). */
  shortcut?: string | false;
  /**
   * Fit the layout to its parent instead of the viewport: the provider fills the parent's height,
   * the sidebar matches it and `SidebarInset` scrolls on its own. For a sidebar inside a panel,
   * a dialog or a preview frame.
   */
  contained?: boolean;
}

/**
 * Holds the sidebar's state and lays out a `Sidebar` beside a `SidebarInset`. On wide screens
 * the sidebar expands and collapses, remembered with `storageKey`; below the `md` breakpoint it
 * opens as a drawer. Ctrl/⌘+B toggles it (except while typing), and the widths come from the
 * `--sidebar-width` and `--sidebar-width-icon` CSS variables, which default to the theme's
 * sidebar widths.
 *
 * @example
 * <SidebarProvider storageKey="app:sidebar">
 *   <AppSidebar />
 *   <SidebarInset>
 *     <header><SidebarTrigger /></header>
 *     {children}
 *   </SidebarInset>
 * </SidebarProvider>
 */
export function SidebarProvider({
  defaultOpen = true,
  open: openProp,
  onOpenChange,
  storageKey,
  shortcut = "mod+b",
  contained = false,
  className,
  children,
  ...props
}: SidebarProviderProps) {
  const isMobile = useMediaQuery(MOBILE_QUERY);
  const stored = useSyncExternalStore(
    subscribeStoredCollapse,
    () => readStoredCollapse(storageKey),
    () => null,
  );
  const [localOpen, setLocalOpen] = useState(defaultOpen);
  const open = openProp ?? (stored === null ? localOpen : !stored);

  const setOpen = useCallback(
    (value: OpenUpdate) => {
      const next = typeof value === "function" ? value(open) : value;
      if (next === open) return;
      if (openProp === undefined) {
        if (storageKey) writeStoredCollapse(storageKey, !next);
        setLocalOpen(next);
      }
      onOpenChange?.(next);
    },
    [open, openProp, storageKey, onOpenChange],
  );

  const drawerOpener = useRef<HTMLElement | null>(null);
  const [openMobileState, setOpenMobileState] = useState(false);
  // Growing past the breakpoint closes the drawer, so it does not reappear when the window shrinks.
  const [wasMobile, setWasMobile] = useState(isMobile);
  if (wasMobile !== isMobile) {
    setWasMobile(isMobile);
    if (!isMobile) setOpenMobileState(false);
  }
  const openMobile = isMobile && openMobileState;
  const setOpenMobile = useCallback(
    (value: OpenUpdate) => {
      const next = typeof value === "function" ? value(openMobile) : value;
      if (next && !openMobile) {
        const focused = document.activeElement;
        drawerOpener.current =
          focused instanceof HTMLElement && focused !== document.body ? focused : null;
      }
      setOpenMobileState(next);
    },
    [openMobile],
  );

  const toggleSidebar = useCallback(() => {
    if (isMobile) setOpenMobile((current) => !current);
    else setOpen((current) => !current);
  }, [isMobile, setOpen, setOpenMobile]);

  useKeyboardShortcut(
    shortcut || "mod+b",
    (event) => {
      // In text, Ctrl/⌘+B means bold.
      if (isEditableTarget(event.target)) return;
      event.preventDefault();
      toggleSidebar();
    },
    { enabled: shortcut !== false, preventDefault: false },
  );

  const sidebarId = `${useId()}-sidebar`;
  const state: SidebarState = open ? "expanded" : "collapsed";
  const value = useMemo<SidebarInternals>(
    () => ({
      state,
      open,
      setOpen,
      openMobile,
      setOpenMobile,
      isMobile,
      toggleSidebar,
      sidebarId,
      shortcut,
      contained,
      drawerOpener,
    }),
    [
      state,
      open,
      setOpen,
      openMobile,
      setOpenMobile,
      isMobile,
      toggleSidebar,
      sidebarId,
      shortcut,
      contained,
    ],
  );

  return (
    <SidebarContext value={value}>
      <div
        data-slot="sidebar-wrapper"
        data-state={state}
        data-contained={contained ? "" : undefined}
        className={cn(
          "group/sidebar-wrapper flex w-full",
          "[--sidebar-width-icon:var(--tb-sidebar-collapsed-width,4rem)] [--sidebar-width:var(--tb-sidebar-width,16rem)]",
          contained ? "h-full min-h-0 overflow-hidden" : "min-h-svh",
          // The inset variant sets the sidebar on a tinted ground and raises the content.
          "md:has-[[data-slot=sidebar][data-variant=inset]]:bg-muted/50",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </SidebarContext>
  );
}
