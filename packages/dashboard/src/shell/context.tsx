"use client";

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
  type ComponentType,
  type ReactNode,
} from "react";
import { createAccessCheck, type AccessCheck, type DashboardAccess } from "../config/access.js";
import type { DashboardLabels } from "../config/labels.js";
import { filterNavigation, findActiveTrail, type ActiveTrail } from "../config/navigation.js";
import { isExternalHref } from "../config/paths.js";
import type { Dashboard, DashboardNavGroup } from "../config/types.js";

/**
 * A router's link component, such as Next.js `Link`. It receives `href` and ordinary anchor
 * props. Wrap links that take another prop: `({ href, ...props }) => <Link to={href} {...props} />`.
 */
export type DashboardLinkComponent = ComponentType<ComponentProps<"a"> & { href: string }>;

export interface DashboardContextValue {
  dashboard: Dashboard;
  labels: DashboardLabels;
  currentPath: string;
  /** The navigation this user may see. */
  navigation: readonly DashboardNavGroup[];
  /** Where the current page sits, hidden items included. */
  trail: ActiveTrail | null;
  /** Whether the user passes a set of access rules. */
  can: AccessCheck;
  /** Go to an href: through `onNavigate`, or a full page load without one. */
  navigate: (href: string) => void;
  onNavigate?: ((href: string) => void) | undefined;
  linkComponent?: DashboardLinkComponent | undefined;
  /** The sidebar shows icons only: always in `mini` mode, by choice in `collapsible` mode. */
  sidebarCollapsed: boolean;
  sidebarCollapsible: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
  mobileNavOpen: boolean;
  /**
   * Opens or closes the navigation drawer. Pass the element that opens it, so focus can return
   * there; it defaults to the focused element.
   */
  setMobileNavOpen: (open: boolean, opener?: HTMLElement | null) => void;
  /** Overlays render here so a scoped theme reaches them. */
  portalContainer: HTMLElement | undefined;
  setPortalContainer: (element: HTMLElement | null) => void;
  /** Id of the main content region, for the skip link and focus after navigation. */
  mainId: string;
  focusMain: () => void;
  /**
   * Where the navigation drawer was opened: the path, to tell whether a link inside it navigated,
   * and the element that opened it, to return focus to when it did not.
   */
  drawerOrigin: { current: DrawerOrigin };
}

export interface DrawerOrigin {
  path: string;
  opener: HTMLElement | null;
}

const DashboardContext = createContext<DashboardContextValue | null>(null);
DashboardContext.displayName = "DashboardContext";

/** The dashboard around this component. Throws outside a `DashboardProvider` or `DashboardShell`. */
export function useDashboard(): DashboardContextValue {
  const value = use(DashboardContext);
  if (!value) {
    throw new Error(
      "[tibeb] useDashboard must be used within <DashboardShell> or <DashboardProvider>.",
    );
  }
  return value;
}

/** The dashboard around this component, or null, for parts that also work on their own. */
export function useOptionalDashboard(): DashboardContextValue | null {
  return use(DashboardContext);
}

// The collapsed sidebar can persist in localStorage: a tiny external store that follows other tabs.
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
    return value === "collapsed" ? true : value === "expanded" ? false : null;
  } catch {
    return null;
  }
}

function writeStored(key: string, collapsed: boolean) {
  try {
    window.localStorage.setItem(key, collapsed ? "collapsed" : "expanded");
  } catch {
    // Storage can be unavailable (private mode, quotas); the in-memory state still changes.
  }
  for (const listener of listeners) listener();
}

export interface DashboardProviderProps {
  /** The configuration from `createDashboard`. */
  dashboard: Dashboard;
  /** The current location's path, from your router: `"/loans/1043"`. */
  currentPath: string;
  /**
   * Navigates in a single-page app, such as `router.push`. Without `linkComponent`, links call
   * it on a plain click; search and other programmatic navigation always use it. Without it,
   * links load pages normally.
   */
  onNavigate?: (href: string) => void;
  /** Your router's link component, for prefetching and client-side transitions. */
  linkComponent?: DashboardLinkComponent;
  /** What the user may do: permissions, roles and feature flags. */
  access?: DashboardAccess;
  /** Controlled collapsed state of a `collapsible` sidebar. */
  sidebarCollapsed?: boolean;
  defaultSidebarCollapsed?: boolean;
  onSidebarCollapsedChange?: (collapsed: boolean) => void;
  children: ReactNode;
}

/**
 * Supplies the dashboard configuration, current path and access to the shell's parts. Use it
 * directly to compose a custom layout; `DashboardShell` includes it.
 */
export function DashboardProvider({
  dashboard,
  currentPath,
  onNavigate,
  linkComponent,
  access,
  sidebarCollapsed: collapsedProp,
  defaultSidebarCollapsed = false,
  onSidebarCollapsedChange,
  children,
}: DashboardProviderProps) {
  const can = useMemo(() => createAccessCheck(access), [access]);
  const navigation = useMemo(
    () => filterNavigation(dashboard.navigation, can),
    [dashboard.navigation, can],
  );
  const trail = useMemo(
    () =>
      findActiveTrail(
        filterNavigation(dashboard.navigation, can, { includeHidden: true }),
        currentPath,
      ),
    [dashboard.navigation, can, currentPath],
  );

  const mode = dashboard.layout.sidebar;
  const storageKey = dashboard.layout.storageKey
    ? `${dashboard.layout.storageKey}:sidebar`
    : undefined;
  const stored = useSyncExternalStore(
    subscribe,
    () => readStored(storageKey),
    () => null,
  );
  const [localCollapsed, setLocalCollapsed] = useState(defaultSidebarCollapsed);
  const chosen = collapsedProp ?? stored ?? localCollapsed;
  const sidebarCollapsed = mode === "mini" ? true : mode === "expanded" ? false : chosen;

  const setSidebarCollapsed = useCallback(
    (collapsed: boolean) => {
      if (mode !== "collapsible") return;
      if (collapsedProp === undefined) {
        if (storageKey) writeStored(storageKey, collapsed);
        setLocalCollapsed(collapsed);
      }
      onSidebarCollapsedChange?.(collapsed);
    },
    [mode, collapsedProp, storageKey, onSidebarCollapsedChange],
  );

  // The drawer closes whenever the path changes, so a link inside it never leaves it open.
  const [mobileNavOpen, setMobileNavOpenState] = useState(false);
  const [drawerPath, setDrawerPath] = useState(currentPath);
  if (drawerPath !== currentPath) {
    setDrawerPath(currentPath);
    setMobileNavOpenState(false);
  }
  const drawerOrigin = useRef<DrawerOrigin>({ path: currentPath, opener: null });
  const setMobileNavOpen = useCallback(
    (open: boolean, opener?: HTMLElement | null) => {
      if (open) {
        const focused = document.activeElement;
        drawerOrigin.current = {
          path: currentPath,
          opener:
            opener ??
            (focused instanceof HTMLElement && focused !== document.body ? focused : null),
        };
      }
      setMobileNavOpenState(open);
    },
    [currentPath],
  );

  const [portalContainer, setPortalContainerState] = useState<HTMLElement>();
  const setPortalContainer = useCallback((element: HTMLElement | null) => {
    setPortalContainerState(element ?? undefined);
  }, []);

  const mainId = `${useId()}-main`;
  const focusMain = useCallback(() => {
    document.getElementById(mainId)?.focus({ preventScroll: true });
  }, [mainId]);

  const navigate = useCallback(
    (href: string) => {
      if (isExternalHref(href)) {
        window.open(href, "_blank", "noopener,noreferrer");
      } else if (onNavigate) {
        onNavigate(href);
      } else {
        window.location.assign(href);
      }
    },
    [onNavigate],
  );

  const value = useMemo<DashboardContextValue>(
    () => ({
      dashboard,
      labels: dashboard.labels,
      currentPath,
      navigation,
      trail,
      can,
      navigate,
      onNavigate,
      linkComponent,
      sidebarCollapsed,
      sidebarCollapsible: mode === "collapsible",
      setSidebarCollapsed,
      mobileNavOpen,
      setMobileNavOpen,
      portalContainer,
      setPortalContainer,
      mainId,
      focusMain,
      drawerOrigin,
    }),
    [
      dashboard,
      currentPath,
      navigation,
      trail,
      can,
      navigate,
      onNavigate,
      linkComponent,
      sidebarCollapsed,
      mode,
      setSidebarCollapsed,
      mobileNavOpen,
      setMobileNavOpen,
      portalContainer,
      setPortalContainer,
      mainId,
      focusMain,
    ],
  );

  return <DashboardContext value={value}>{children}</DashboardContext>;
}
