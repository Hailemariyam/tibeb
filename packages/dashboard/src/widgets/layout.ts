import type { DashboardWidgetDefinition, WidgetConfig } from "../config/types.js";

/** Which widgets show and in what order. Ids of hidden widgets stay in `order`. */
export interface WidgetLayout {
  order: readonly string[];
  hidden: readonly string[];
}

/** Widgets from a configuration, with defaults filled in. */
export function resolveWidgets(
  widgets: readonly (WidgetConfig | DashboardWidgetDefinition)[],
): DashboardWidgetDefinition[] {
  return widgets.map((widget) => ({
    ...widget,
    size: widget.size ?? "md",
    defaultHidden: widget.defaultHidden ?? false,
  }));
}

/** The configured order, with `defaultHidden` widgets hidden. */
export function defaultWidgetLayout(widgets: readonly DashboardWidgetDefinition[]): WidgetLayout {
  return {
    order: widgets.map((widget) => widget.id),
    hidden: widgets.filter((widget) => widget.defaultHidden).map((widget) => widget.id),
  };
}

/**
 * Fits a saved layout to the current widgets: unknown ids are dropped, and widgets added since it
 * was saved join at the end with their default visibility.
 */
export function reconcileWidgetLayout(
  layout: WidgetLayout | null | undefined,
  widgets: readonly DashboardWidgetDefinition[],
): WidgetLayout {
  if (!layout) return defaultWidgetLayout(widgets);
  const known = new Set(widgets.map((widget) => widget.id));
  const order = [...new Set(layout.order)].filter((id) => known.has(id));
  const saved = new Set(order);
  const added = widgets.filter((widget) => !saved.has(widget.id));
  return {
    order: [...order, ...added.map((widget) => widget.id)],
    hidden: [
      ...new Set([
        ...layout.hidden.filter((id) => saved.has(id)),
        ...added.filter((widget) => widget.defaultHidden).map((widget) => widget.id),
      ]),
    ],
  };
}

/** Moves a widget earlier (negative offset) or later, staying within the list. */
export function moveWidget(layout: WidgetLayout, id: string, offset: number): WidgetLayout {
  const order = [...layout.order];
  const from = order.indexOf(id);
  if (from === -1) return layout;
  const to = Math.min(Math.max(from + offset, 0), order.length - 1);
  if (to === from) return layout;
  order.splice(from, 1);
  order.splice(to, 0, id);
  return { order, hidden: layout.hidden };
}

export function setWidgetVisible(layout: WidgetLayout, id: string, visible: boolean): WidgetLayout {
  const hidden = layout.hidden.filter((hiddenId) => hiddenId !== id);
  return { order: layout.order, hidden: visible ? hidden : [...hidden, id] };
}

export function sameWidgetLayout(a: WidgetLayout, b: WidgetLayout): boolean {
  return (
    a.order.length === b.order.length &&
    a.order.every((id, index) => b.order[index] === id) &&
    a.hidden.length === b.hidden.length &&
    a.hidden.every((id) => b.hidden.includes(id))
  );
}

/** Reads a layout saved as JSON, or null when it is missing or malformed. */
export function parseWidgetLayout(value: string | null): WidgetLayout | null {
  if (!value) return null;
  try {
    const parsed: unknown = JSON.parse(value);
    if (typeof parsed !== "object" || parsed === null) return null;
    const { order, hidden } = parsed as Record<string, unknown>;
    const strings = (list: unknown): list is string[] =>
      Array.isArray(list) && list.every((item) => typeof item === "string");
    return strings(order) && strings(hidden) ? { order, hidden } : null;
  } catch {
    return null;
  }
}
