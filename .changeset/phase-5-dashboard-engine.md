---
"@tibeb/dashboard": minor
"@tibeb/themes": minor
"@tibeb/overlays": minor
---

Phase 5, the dashboard engine: one configuration becomes a complete application shell.

- `@tibeb/dashboard` (new):
  - `createDashboard` validates and resolves a configuration: brand, layout, navigation groups
    and items (icons by component or name, badges, nesting, hidden and external items), header
    tools, appearance (built into a theme), widgets, footer and translatable labels.
  - `DashboardShell` renders the sidebar (expanded, collapsible or mini), horizontal, topbar,
    split, full-width and custom layouts, with a drawer on narrow widths, a skip link and focus
    management after navigation. Router-agnostic: pass `currentPath` and `onNavigate` or a
    `linkComponent`.
  - Access rules on groups, items, commands and widgets: `permission` (all), `roles` (any) and
    `feature` flags, checked with `createAccessCheck`. Presentation only; authorize on the
    server.
  - Header tools usable on their own: `DashboardSearch` (command palette over pages and
    actions), `NotificationCenter`, `UserMenu`, `WorkspaceSwitcher` and `ThemeSwitcher`.
  - Parts for custom layouts: `DashboardProvider`, `DashboardSidebar`, `DashboardHeader`,
    `NavTree`, `DashboardSplitNav`, `DashboardHorizontalNav`, `DashboardTopbarSections`,
    `DashboardSecondaryNav`, `DashboardMain`, `DashboardMobileNav`, `DashboardPage`,
    `DashboardBreadcrumbs`, `DashboardLink` and `useDashboard`.
  - Widgets: `DashboardWidget` (loading, error with retry, empty), `WidgetGrid`,
    `WidgetCustomizer` and `useWidgetLayout`, with layouts saved in localStorage or controlled.
  - Navigation helpers: `filterNavigation`, `findActiveTrail`, `flattenNavigation`, `itemHref`,
    `matchHref`, `normalizePath`, `isSafeHref` and `isExternalHref`.
- `@tibeb/themes`: `useOptionalTheme` returns the theme context, or null outside a
  `ThemeProvider`.
- `@tibeb/overlays`: `CommandDialog` accepts a `container` for its portal, so a scoped theme
  reaches the palette.
