import type { Density, RadiusPreset, Theme, ThemeColors, ThemeMode, Tone } from "@tibeb-ui/core";
import type { ThemePresetName } from "@tibeb-ui/themes";
import type { ComponentType, ReactElement } from "react";
import type { AccessRules } from "./access.js";
import type { DashboardLabels } from "./labels.js";

/** An icon component, such as `Users` from lucide-react. */
export type DashboardIconComponent = ComponentType<{ className?: string }>;

/**
 * An icon: a component (`Users`), an element (`<Users />`), or the name of an icon registered in
 * the configuration's `icons` map (`"users"`), which keeps navigation serializable as JSON.
 */
export type DashboardIcon = string | DashboardIconComponent | ReactElement;

/** An icon after `createDashboard` has looked up its name. */
export type ResolvedIcon = DashboardIconComponent | ReactElement;

/**
 * A count or short status next to a navigation item. Give `label` when the value alone does not
 * explain itself to a screen reader: `{ value: 12, label: "12 waiting for review" }`.
 */
export type NavBadge = string | number | { value: string | number; label?: string; tone?: Tone };

export interface ResolvedNavBadge {
  value: string | number;
  label?: string;
  tone: Tone;
}

/** One navigation entry. Nest `items` for sub-pages. */
export interface NavItemConfig extends AccessRules {
  /** A stable id. Defaults to one derived from the href or label. */
  id?: string;
  label: string;
  /** Where the item goes. Required unless it only groups nested `items`. */
  href?: string;
  icon?: DashboardIcon;
  badge?: NavBadge;
  /** Opens in a new tab with an external-link icon. On by default for absolute URLs. */
  external?: boolean;
  /** Active only on its own path, not on the paths below it. */
  exact?: boolean;
  /** A short explanation shown in search results and menus. */
  description?: string;
  /** Extra words that find this item in search. */
  keywords?: readonly string[];
  /**
   * Leaves the item out of menus while keeping it for breadcrumbs and active route detection, for
   * example a detail page reached from a table.
   */
  hidden?: boolean;
  /** Start with the nested items shown. They also open whenever one of them is active. */
  defaultOpen?: boolean;
  items?: readonly NavItemConfig[];
}

/** A titled section of the navigation. */
export interface NavGroupConfig extends AccessRules {
  id?: string;
  /** The section heading. Leave it out for an untitled first section. */
  title?: string;
  /** Shown in the split layout's rail. */
  icon?: DashboardIcon;
  /** Let people fold the section away. */
  collapsible?: boolean;
  /** For a collapsible section: start open. Defaults to true. */
  defaultOpen?: boolean;
  hidden?: boolean;
  items: readonly NavItemConfig[];
}

export interface DashboardNavItem extends Omit<
  NavItemConfig,
  "id" | "icon" | "badge" | "external" | "hidden" | "items"
> {
  id: string;
  icon?: ResolvedIcon;
  badge?: ResolvedNavBadge;
  external: boolean;
  hidden: boolean;
  items: readonly DashboardNavItem[];
}

export interface DashboardNavGroup extends Omit<
  NavGroupConfig,
  "id" | "icon" | "collapsible" | "defaultOpen" | "hidden" | "items"
> {
  id: string;
  icon?: ResolvedIcon;
  collapsible: boolean;
  defaultOpen: boolean;
  hidden: boolean;
  items: readonly DashboardNavItem[];
}

/**
 * - `sidebar`: a vertical sidebar (see `sidebar` for expanded, collapsible or mini).
 * - `horizontal`: navigation across the header, nested items in dropdowns.
 * - `topbar`: top-level sections in the header and the active section's pages in a second bar.
 * - `split`: a rail of section icons beside a panel listing the chosen section's pages.
 * - `full-width`: no persistent navigation; a menu button opens it, and content uses the width.
 * - `custom`: the shell provides context and the outer frame; compose the parts yourself.
 */
export type DashboardLayoutType =
  "sidebar" | "horizontal" | "topbar" | "split" | "full-width" | "custom";

/**
 * - `expanded`: always shows labels.
 * - `collapsible`: labels, with a button (and Ctrl/⌘+B) to shrink it to icons.
 * - `mini`: always icons, with labels in tooltips.
 */
export type SidebarMode = "expanded" | "collapsible" | "mini";

export interface DashboardLayoutConfig {
  /** Defaults to `"sidebar"`. */
  type?: DashboardLayoutType;
  /** For the sidebar layout. Defaults to `"collapsible"`. */
  sidebar?: SidebarMode;
  /** Show the header. Defaults to true. */
  header?: boolean;
  /** Show breadcrumbs above page titles. Defaults to true. */
  breadcrumbs?: boolean;
  /** `contained` centers content at the page width; `full` uses all of it. */
  content?: "contained" | "full";
  /** Remember the collapsed sidebar in localStorage under this key. */
  storageKey?: string;
}

/** Which header tools to show. Each also needs its data, such as `user` for the user menu. */
export interface DashboardHeaderConfig {
  /** Page search and command palette (Ctrl/⌘+K). Defaults to true. */
  search?: boolean;
  /** Light, dark and system mode switcher. Needs a `ThemeProvider`. Defaults to true. */
  themeSwitcher?: boolean;
  /** Defaults to true. */
  notifications?: boolean;
  /** Defaults to true. */
  userMenu?: boolean;
  /** Defaults to true. */
  workspaceSwitcher?: boolean;
}

export interface DashboardBrand {
  /** The application's name, shown beside the logo and used for accessible names. */
  name: string;
  /** An image URL or an element. */
  logo?: string | ReactElement;
  /** Where the logo links. Defaults to the first navigation item. */
  href?: string;
  /** Document title pattern for `DashboardPage`, such as `"%s · Kaleb Lending"`. */
  titleTemplate?: string;
}

/**
 * The application's look. `createDashboard` turns it into a `theme` to pass to `ThemeProvider`
 * (or `DashboardShell`'s `scopeTheme`), and `theme` becomes the default color mode.
 */
export interface DashboardAppearance {
  /** The default color mode: light, dark, system or a custom mode. */
  theme?: ThemeMode;
  preset?: ThemePresetName;
  density?: Density;
  radius?: RadiusPreset;
  colors?: Partial<ThemeColors>;
}

export type WidgetSize = "sm" | "md" | "lg" | "full";

/** A dashboard widget the user can show, hide and reorder. The application renders it. */
export interface WidgetConfig extends AccessRules {
  id: string;
  title: string;
  description?: string;
  /** Columns it spans on a wide grid of four: sm 1, md 2, lg 3, full 4. Defaults to `"md"`. */
  size?: WidgetSize;
  /** Start hidden; people can add it from the customizer. */
  defaultHidden?: boolean;
}

export interface DashboardWidgetDefinition extends Omit<WidgetConfig, "size" | "defaultHidden"> {
  size: WidgetSize;
  defaultHidden: boolean;
}

export interface DashboardFooterLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface DashboardFooterConfig {
  text?: string;
  links?: readonly DashboardFooterLink[];
}

export interface DashboardConfig {
  brand: DashboardBrand;
  layout?: DashboardLayoutConfig;
  header?: DashboardHeaderConfig;
  appearance?: DashboardAppearance;
  navigation: readonly NavGroupConfig[];
  widgets?: readonly WidgetConfig[];
  /** An optional footer below the content. */
  footer?: DashboardFooterConfig;
  /** Icons that navigation can name: `{ users: Users }` lets an item say `icon: "users"`. */
  icons?: Readonly<Record<string, DashboardIconComponent>>;
  /** Interface text, for translation. */
  labels?: Partial<DashboardLabels>;
}

/** A validated, fully resolved dashboard configuration. Create one with `createDashboard`. */
export interface Dashboard {
  brand: DashboardBrand;
  layout: Required<Omit<DashboardLayoutConfig, "storageKey">> & { storageKey?: string };
  header: Required<DashboardHeaderConfig>;
  navigation: readonly DashboardNavGroup[];
  widgets: readonly DashboardWidgetDefinition[];
  footer?: DashboardFooterConfig;
  labels: DashboardLabels;
  /** The theme built from `appearance`, when it sets a preset, density, radius or colors. */
  theme?: Theme;
  /** The color mode from `appearance.theme`. Defaults to `"system"`. */
  defaultMode: ThemeMode;
}
