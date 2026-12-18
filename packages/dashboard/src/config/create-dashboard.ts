import type { Tone } from "@tibeb-ui/core";
import { createTheme } from "@tibeb-ui/themes";
import { isValidElement } from "react";
import { defaultDashboardLabels, type DashboardLabels } from "./labels.js";
import { isExternalHref, isSafeHref } from "./paths.js";
import type {
  Dashboard,
  DashboardConfig,
  DashboardIcon,
  DashboardLayoutType,
  DashboardNavGroup,
  DashboardNavItem,
  DashboardWidgetDefinition,
  NavBadge,
  NavItemConfig,
  ResolvedIcon,
  ResolvedNavBadge,
  SidebarMode,
  WidgetSize,
} from "./types.js";

const LAYOUTS: readonly DashboardLayoutType[] = [
  "sidebar",
  "horizontal",
  "topbar",
  "split",
  "full-width",
  "custom",
];
const SIDEBARS: readonly SidebarMode[] = ["expanded", "collapsible", "mini"];
const WIDGET_SIZES: readonly WidgetSize[] = ["sm", "md", "lg", "full"];
const TONES: readonly Tone[] = [
  "neutral",
  "primary",
  "secondary",
  "accent",
  "success",
  "warning",
  "destructive",
  "info",
];

function fail(message: string): never {
  throw new Error(`[tibeb] createDashboard: ${message}`);
}

function slug(value: string): string {
  const result = value
    .toLowerCase()
    .replace(/^#?\/+/, "")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
  return result === "" ? "item" : result;
}

/** Hands out ids, deriving unique ones and refusing duplicate explicit ones. */
function idRegistry(kind: string) {
  const used = new Set<string>();
  return (explicit: string | undefined, fallback: string): string => {
    if (explicit !== undefined) {
      if (explicit.trim() === "") fail(`a ${kind} id must not be empty.`);
      if (used.has(explicit)) fail(`two ${kind}s share the id "${explicit}".`);
      used.add(explicit);
      return explicit;
    }
    const base = slug(fallback);
    let id = base;
    for (let count = 2; used.has(id); count++) id = `${base}-${count}`;
    used.add(id);
    return id;
  };
}

function checkHref(href: string | undefined, where: string): void {
  if (href === undefined) return;
  if (typeof href !== "string" || href.trim() === "") fail(`${where} has an empty href.`);
  if (!isSafeHref(href)) {
    fail(`${where} has an unsafe href "${href}". Use a path or an http(s), mailto or tel URL.`);
  }
}

function resolveIcon(
  icon: DashboardIcon | undefined,
  icons: DashboardConfig["icons"],
  where: string,
): ResolvedIcon | undefined {
  if (icon === undefined) return undefined;
  if (typeof icon === "string") {
    const component = icons && Object.hasOwn(icons, icon) ? icons[icon] : undefined;
    if (!component) {
      fail(`${where} names the icon "${icon}", which is not in the configuration's icons map.`);
    }
    return component;
  }
  if (isValidElement(icon) || typeof icon === "function" || typeof icon === "object") {
    return icon;
  }
  return fail(`${where} has an icon that is not a component, element or registered name.`);
}

function resolveBadge(badge: NavBadge | undefined, where: string): ResolvedNavBadge | undefined {
  if (badge === undefined) return undefined;
  if (typeof badge === "string" || typeof badge === "number") {
    return { value: badge, tone: "primary" };
  }
  const tone = badge.tone ?? "primary";
  if (!TONES.includes(tone)) fail(`${where} has an unknown badge tone "${String(tone)}".`);
  return badge.label === undefined
    ? { value: badge.value, tone }
    : { value: badge.value, label: badge.label, tone };
}

/**
 * Validates a dashboard configuration and resolves its defaults, icon names, ids and theme. The
 * result drives `DashboardShell`, so one engine can power different applications through
 * configuration alone. Throws a descriptive error for an invalid configuration.
 */
export function createDashboard(config: DashboardConfig): Dashboard {
  const { brand } = config;
  if (!brand || typeof brand.name !== "string" || brand.name.trim() === "") {
    fail("brand.name is required.");
  }
  checkHref(brand.href, "brand");

  const layout = config.layout ?? {};
  const type = layout.type ?? "sidebar";
  if (!LAYOUTS.includes(type)) {
    fail(`layout.type "${String(type)}" is not one of ${LAYOUTS.join(", ")}.`);
  }
  const sidebar = layout.sidebar ?? "collapsible";
  if (!SIDEBARS.includes(sidebar)) {
    fail(`layout.sidebar "${String(sidebar)}" is not one of ${SIDEBARS.join(", ")}.`);
  }
  const content = layout.content ?? (type === "full-width" ? "full" : "contained");
  if (content !== "contained" && content !== "full") {
    fail(`layout.content "${String(content)}" must be "contained" or "full".`);
  }

  if (!Array.isArray(config.navigation)) fail("navigation must be an array of groups.");
  const groupId = idRegistry("navigation group");
  const itemId = idRegistry("navigation item");

  const resolveItem = (item: NavItemConfig, where: string): DashboardNavItem => {
    if (!item || typeof item.label !== "string" || item.label.trim() === "") {
      fail(`${where} needs a label.`);
    }
    const label = `${where} "${item.label}"`;
    checkHref(item.href, label);
    const children = item.items ?? [];
    if (!item.href && children.length === 0) {
      fail(`${label} needs an href or nested items.`);
    }
    const { id, icon, badge, external, hidden, ...rest } = item;
    const resolved: DashboardNavItem = {
      ...rest,
      id: itemId(id, item.href ?? item.label),
      external: external ?? (item.href !== undefined && isExternalHref(item.href)),
      hidden: hidden ?? false,
      items: children.map((child) => resolveItem(child, `an item under "${item.label}"`)),
    };
    const resolvedIcon = resolveIcon(icon, config.icons, label);
    if (resolvedIcon) resolved.icon = resolvedIcon;
    const resolvedBadge = resolveBadge(badge, label);
    if (resolvedBadge) resolved.badge = resolvedBadge;
    return resolved;
  };

  const navigation: DashboardNavGroup[] = config.navigation.map((group, index) => {
    const where = group.title
      ? `navigation group "${group.title}"`
      : `navigation group ${index + 1}`;
    if (!Array.isArray(group.items)) fail(`${where} needs an items array.`);
    const { id, icon, collapsible, defaultOpen, hidden, items, ...rest } = group;
    const resolved: DashboardNavGroup = {
      ...rest,
      id: groupId(id, group.title ?? `group-${index + 1}`),
      collapsible: collapsible ?? false,
      defaultOpen: defaultOpen ?? true,
      hidden: hidden ?? false,
      items: items.map((item: NavItemConfig) => resolveItem(item, `an item in ${where}`)),
    };
    const resolvedIcon = resolveIcon(icon, config.icons, where);
    if (resolvedIcon) resolved.icon = resolvedIcon;
    return resolved;
  });

  const widgetIds = new Set<string>();
  const widgets: DashboardWidgetDefinition[] = (config.widgets ?? []).map((widget) => {
    if (!widget || typeof widget.id !== "string" || widget.id.trim() === "") {
      fail("every widget needs an id.");
    }
    if (widgetIds.has(widget.id)) fail(`two widgets share the id "${widget.id}".`);
    widgetIds.add(widget.id);
    if (typeof widget.title !== "string" || widget.title.trim() === "") {
      fail(`widget "${widget.id}" needs a title.`);
    }
    const size = widget.size ?? "md";
    if (!WIDGET_SIZES.includes(size)) {
      fail(`widget "${widget.id}" has an unknown size "${String(size)}".`);
    }
    return { ...widget, size, defaultHidden: widget.defaultHidden ?? false };
  });

  for (const link of config.footer?.links ?? [])
    checkHref(link.href, `footer link "${link.label}"`);

  const appearance = config.appearance ?? {};
  const theme =
    appearance.preset || appearance.density || appearance.radius || appearance.colors
      ? createTheme({
          ...(appearance.preset ? { preset: appearance.preset } : {}),
          appearance: {
            ...(appearance.density ? { density: appearance.density } : {}),
            ...(appearance.radius ? { radius: appearance.radius } : {}),
          },
          ...(appearance.colors ? { colors: appearance.colors } : {}),
        })
      : undefined;

  const labels: DashboardLabels = {
    ...defaultDashboardLabels,
    ...config.labels,
    themeModes: { ...defaultDashboardLabels.themeModes, ...config.labels?.themeModes },
  };

  const dashboard: Dashboard = {
    brand,
    layout: {
      type,
      sidebar,
      header: layout.header ?? true,
      breadcrumbs: layout.breadcrumbs ?? true,
      content,
      ...(layout.storageKey ? { storageKey: layout.storageKey } : {}),
    },
    header: {
      search: config.header?.search ?? true,
      themeSwitcher: config.header?.themeSwitcher ?? true,
      notifications: config.header?.notifications ?? true,
      userMenu: config.header?.userMenu ?? true,
      workspaceSwitcher: config.header?.workspaceSwitcher ?? true,
    },
    navigation,
    widgets,
    labels,
    defaultMode: appearance.theme ?? "system",
  };
  if (config.footer) dashboard.footer = config.footer;
  if (theme) dashboard.theme = theme;
  return dashboard;
}
