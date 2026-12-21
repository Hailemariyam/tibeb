"use client";

import { Drawer, DrawerBody, DrawerContent, DrawerHeader, DrawerTitle } from "@tibeb-ui/overlays";
import { IconButton } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { PanelRight, X } from "lucide-react";
import { useCallback, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useDashboard } from "./context.js";

/*
 * The panel sits beside the page from a dashboard width of 80rem (`@7xl/dashboard`) up; below it,
 * the same content opens in a drawer. 80rem leaves a sidebar, a 44rem page and the 20rem panel
 * side by side. Class names stay literal so Tailwind finds them.
 */

// The open panel can persist in localStorage: a tiny external store that follows other tabs.
const listeners = new Set<() => void>();

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

function readStored(key: string | undefined): boolean | null {
  if (!key) return null;
  try {
    const value = window.localStorage.getItem(key);
    return value === "open" ? true : value === "closed" ? false : null;
  } catch {
    return null;
  }
}

function writeStored(key: string, open: boolean) {
  try {
    window.localStorage.setItem(key, open ? "open" : "closed");
  } catch {
    // Storage can be unavailable (private mode, quotas); the in-memory state still changes.
  }
  for (const listener of listeners) listener();
}

export interface DashboardAsideState {
  /** The panel shows beside the page on wide screens. */
  open: boolean;
  setOpen: (open: boolean) => void;
  /** The panel's drawer is open on narrow screens. */
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean, opener?: HTMLElement | null) => void;
  /** Where the drawer opened: focus returns to the opener unless the page changed since. */
  origin: { current: { path: string; opener: HTMLElement | null } };
  panelId: string;
  titleId: string;
}

/** The side panel's state: open beside the page on wide screens, or in a drawer on narrow ones. */
export function useDashboardAside(defaultOpen: boolean): DashboardAsideState {
  const { dashboard, currentPath } = useDashboard();
  const storageKey = dashboard.layout.storageKey
    ? `${dashboard.layout.storageKey}:aside`
    : undefined;
  const stored = useSyncExternalStore(
    subscribe,
    () => readStored(storageKey),
    () => null,
  );
  const [localOpen, setLocalOpen] = useState(defaultOpen);
  const open = stored ?? localOpen;
  const setOpen = useCallback(
    (next: boolean) => {
      if (storageKey) writeStored(storageKey, next);
      setLocalOpen(next);
    },
    [storageKey],
  );

  // Like the navigation drawer, the panel's drawer closes when the page changes.
  const [drawerOpen, setDrawerOpenState] = useState(false);
  const [drawerPath, setDrawerPath] = useState(currentPath);
  if (drawerPath !== currentPath) {
    setDrawerPath(currentPath);
    setDrawerOpenState(false);
  }
  const origin = useRef<{ path: string; opener: HTMLElement | null }>({
    path: currentPath,
    opener: null,
  });
  const setDrawerOpen = useCallback(
    (next: boolean, opener?: HTMLElement | null) => {
      if (next) origin.current = { path: currentPath, opener: opener ?? null };
      setDrawerOpenState(next);
    },
    [currentPath],
  );

  const id = useId();
  return {
    open,
    setOpen,
    drawerOpen,
    setDrawerOpen,
    origin,
    panelId: `${id}-panel`,
    titleId: `${id}-panel-title`,
  };
}

interface AsideToggleProps {
  state: DashboardAsideState;
  title: string;
}

/**
 * The header buttons for the side panel. On wide screens one shows and hides the panel beside the
 * page; on narrow screens the other opens it in a drawer. Only one is displayed at a time.
 */
export function DashboardAsideToggle({ state, title }: AsideToggleProps) {
  return (
    <>
      <IconButton
        label={title}
        aria-expanded={state.open}
        aria-controls={state.panelId}
        onClick={() => state.setOpen(!state.open)}
        className={cn(
          "hidden @7xl/dashboard:inline-flex",
          state.open && "bg-muted text-foreground",
        )}
      >
        <PanelRight className="rtl:-scale-x-100" />
      </IconButton>
      <IconButton
        label={title}
        aria-haspopup="dialog"
        aria-expanded={state.drawerOpen}
        onClick={(event) => state.setDrawerOpen(true, event.currentTarget)}
        className="@7xl/dashboard:hidden"
      >
        <PanelRight className="rtl:-scale-x-100" />
      </IconButton>
    </>
  );
}

interface AsidePanelProps {
  state: DashboardAsideState;
  title: string;
  /** Render a complementary landmark. Off when the dashboard is embedded in another page. */
  landmark: boolean;
  children: ReactNode;
}

/** The side panel beside the page on wide screens, with a button to hide it. */
export function DashboardAsidePanel({ state, title, landmark, children }: AsidePanelProps) {
  const { labels } = useDashboard();
  const Element = landmark ? "aside" : "section";
  return (
    <Element
      id={state.panelId}
      aria-labelledby={state.titleId}
      hidden={!state.open}
      data-slot="dashboard-aside"
      className="hidden w-80 shrink-0 flex-col border-s bg-background @7xl/dashboard:flex"
    >
      <div className="flex h-header shrink-0 items-center gap-2 border-b px-4">
        <h2 id={state.titleId} className="min-w-0 flex-1 truncate text-sm font-semibold">
          {title}
        </h2>
        <IconButton size="sm" label={labels.hidePanel(title)} onClick={() => state.setOpen(false)}>
          <X />
        </IconButton>
      </div>
      {/* Focusable so keyboard users can scroll it (WCAG 2.1.1). */}
      <div
        // eslint-disable-next-line jsx-a11y-x/no-noninteractive-tabindex
        tabIndex={0}
        className="grid min-h-0 flex-1 content-start gap-4 overflow-y-auto p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        {children}
      </div>
    </Element>
  );
}

/** The side panel in a drawer on narrow screens. */
export function DashboardAsideDrawer({
  state,
  title,
  children,
}: Omit<AsidePanelProps, "landmark">) {
  const { portalContainer, focusMain, currentPath } = useDashboard();
  return (
    <Drawer open={state.drawerOpen} onOpenChange={(open) => state.setDrawerOpen(open)}>
      <DrawerContent
        side="end"
        size="sm"
        container={portalContainer}
        aria-describedby={undefined}
        // The header button is not a Radix trigger, so return focus to it here, or to the new
        // page's content after a link in the panel navigated.
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          const { path, opener } = state.origin.current;
          if (path !== currentPath || !opener?.isConnected) focusMain();
          else opener.focus();
        }}
      >
        <DrawerHeader className="h-header content-center py-0">
          <DrawerTitle className="text-sm">{title}</DrawerTitle>
        </DrawerHeader>
        <DrawerBody className="grid content-start gap-4 p-4">{children}</DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}
