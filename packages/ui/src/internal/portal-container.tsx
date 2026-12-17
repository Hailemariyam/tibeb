"use client";

import { createContext, use, type ReactNode } from "react";

const PortalContainerContext = createContext<HTMLElement | null>(null);
PortalContainerContext.displayName = "PortalContainerContext";

export interface PortalContainerProviderProps {
  /**
   * Where menus, dialogs, popovers and tooltips below this provider render. `null` or
   * `undefined` keeps the default, `document.body`.
   */
  container: HTMLElement | null | undefined;
  children?: ReactNode;
}

/**
 * Renders every overlay below it into `container` instead of `document.body`, so a theme or
 * direction applied to a region, such as a `ThemeScope`, also reaches its menus and dialogs.
 * A `container` prop on an overlay still wins. `DashboardShell` provides one automatically.
 */
export function PortalContainerProvider({ container, children }: PortalContainerProviderProps) {
  return <PortalContainerContext value={container ?? null}>{children}</PortalContainerContext>;
}

/** The container an overlay should portal into: its own prop, else the nearest provider's. */
export function usePortalContainer(
  container?: Element | DocumentFragment | null,
): Element | DocumentFragment | undefined {
  const fromContext = use(PortalContainerContext);
  return container ?? fromContext ?? undefined;
}
