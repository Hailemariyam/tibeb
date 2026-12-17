"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import type { DashboardWidgetDefinition, WidgetConfig } from "../config/types.js";
import { useOptionalDashboard } from "../shell/context.js";
import {
  defaultWidgetLayout,
  moveWidget,
  parseWidgetLayout,
  reconcileWidgetLayout,
  resolveWidgets,
  sameWidgetLayout,
  setWidgetVisible,
  type WidgetLayout,
} from "./layout.js";

export interface UseWidgetLayoutOptions {
  /**
   * The widgets, usually `dashboard.widgets`. Inside a `DashboardProvider`, widgets the user lacks
   * access to are left out.
   */
  widgets: readonly (WidgetConfig | DashboardWidgetDefinition)[];
  /** Controlled layout, for saving it on the server. */
  layout?: WidgetLayout;
  /** Starting layout when uncontrolled and nothing is saved. Defaults to the configured order. */
  defaultLayout?: WidgetLayout;
  onLayoutChange?: (layout: WidgetLayout) => void;
  /** Save the layout in localStorage under this key. */
  storageKey?: string;
}

export interface WidgetLayoutController {
  /** Every available widget, in layout order. */
  widgets: readonly DashboardWidgetDefinition[];
  /** The widgets to render, in order. */
  visibleWidgets: readonly DashboardWidgetDefinition[];
  layout: WidgetLayout;
  isVisible: (id: string) => boolean;
  setVisible: (id: string, visible: boolean) => void;
  /** Moves a widget earlier (negative) or later. */
  move: (id: string, offset: number) => void;
  /** Back to `defaultLayout`, or the configured order and visibility. */
  reset: () => void;
  /** The layout matches the configuration's default. */
  isDefault: boolean;
}

const listeners = new Set<() => void>();

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

function readStored(key: string | undefined): string | null {
  if (!key) return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStored(key: string, layout: WidgetLayout | null) {
  try {
    if (layout) window.localStorage.setItem(key, JSON.stringify(layout));
    else window.localStorage.removeItem(key);
  } catch {
    // Storage can be unavailable (private mode, quotas); the in-memory layout still changes.
  }
  for (const listener of listeners) listener();
}

/**
 * Widget management: which dashboard widgets show and in what order, controlled, uncontrolled or
 * saved in localStorage. Pass the controller to `WidgetGrid` and `WidgetCustomizer`.
 */
export function useWidgetLayout({
  widgets: widgetsOption,
  layout: layoutProp,
  defaultLayout,
  onLayoutChange,
  storageKey,
}: UseWidgetLayoutOptions): WidgetLayoutController {
  const can = useOptionalDashboard()?.can;
  const available = useMemo(
    () => resolveWidgets(widgetsOption).filter((widget) => (can ? can(widget) : true)),
    [widgetsOption, can],
  );
  const fallback = useMemo(
    () =>
      defaultLayout
        ? reconcileWidgetLayout(defaultLayout, available)
        : defaultWidgetLayout(available),
    [defaultLayout, available],
  );

  const stored = useSyncExternalStore(
    subscribe,
    () => readStored(storageKey),
    () => null,
  );
  const saved = useMemo(() => parseWidgetLayout(stored), [stored]);
  const [local, setLocal] = useState<WidgetLayout | null>(null);
  const source = layoutProp ?? saved ?? local ?? fallback;
  const layout = useMemo(() => reconcileWidgetLayout(source, available), [source, available]);

  const commit = useCallback(
    (next: WidgetLayout | null) => {
      if (layoutProp === undefined) {
        if (storageKey) writeStored(storageKey, next);
        setLocal(next);
      }
      onLayoutChange?.(next ?? fallback);
    },
    [layoutProp, storageKey, onLayoutChange, fallback],
  );

  return useMemo<WidgetLayoutController>(() => {
    const byId = new Map(available.map((widget) => [widget.id, widget]));
    const ordered = layout.order.flatMap((id) => byId.get(id) ?? []);
    const hidden = new Set(layout.hidden);
    return {
      widgets: ordered,
      visibleWidgets: ordered.filter((widget) => !hidden.has(widget.id)),
      layout,
      isVisible: (id) => byId.has(id) && !hidden.has(id),
      setVisible: (id, visible) => commit(setWidgetVisible(layout, id, visible)),
      move: (id, offset) => commit(moveWidget(layout, id, offset)),
      reset: () => commit(null),
      isDefault: sameWidgetLayout(layout, fallback),
    };
  }, [available, layout, fallback, commit]);
}
