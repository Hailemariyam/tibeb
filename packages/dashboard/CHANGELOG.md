# @tibeb-ui/dashboard

## 0.2.0

### Minor Changes

- 4a562fd: Advanced data tables, a dashboard side panel and themed overlays everywhere, for the new admin
  template (`templates/admin`, Aksum Atelier).

  - `@tibeb-ui/tables`:
    - `DataTable` server mode: `server={{ rowCount, onQueryChange }}` turns paging, sorting,
      search (debounced) and filters into one query; facet options accept server `count`s; a
      server table keeps its rows dimmed under a progress bar while the next page loads.
    - `exportOptions`: CSV (UTF-8 byte order mark, formula escaping) or JSON of the selection,
      the page or every matching row (`fetchAll` for server tables), or your own `onExport`.
      Columns choose their value with `meta.exportValue` and opt out with `meta.export: false`.
    - `columnOrdering` (a keyboard-friendly dialog to show, hide and move columns),
      `densityControl` / `defaultDensity`, `error` / `onRetry`, `onRowClick` (ignores clicks on
      controls) and `maxHeight` with a sticky header row.
    - A wide table fades out at any edge that hides columns, a hint that it scrolls sideways (in
      both reading directions).
    - New `CsvImportDialog`: upload or drop a file, match columns (automatic by heading or alias),
      review problems by line, import the valid rows. Also `parseCsv`, `toCsv`, `csvCell`,
      `downloadFile` and `ColumnManagerDialog`.
  - `@tibeb-ui/dashboard`:
    - `DashboardShell` `aside`, `asideTitle` and `defaultAsideOpen`: a side panel beside the page
      on wide screens (toggled from the header and remembered with `layout.storageKey`) and in a
      drawer on narrow ones. Parts exported for custom layouts: `useDashboardAside`,
      `DashboardAsideToggle`, `DashboardAsidePanel`, `DashboardAsideDrawer`. New labels `panel`
      and `hidePanel`.
    - The shell provides a portal container, so every menu, dialog and tooltip inside it follows
      a scoped theme.
    - `DashboardMain` treats a change of query string only (`?new`) as the same page: no scroll
      reset or focus move.
    - Switching layouts keeps the header and the page mounted, so page state and focus survive
      (a form on a settings page no longer resets when the layout changes).
    - `DashboardPage` lays its sections in one flexible column, so wide content scrolls inside its
      own box instead of widening the page.
  - `@tibeb-ui/ui`: `PortalContainerProvider` and `usePortalContainer`. Dialog, DropdownMenu,
    Select and Tooltip render into the provided container unless given their own `container`.
  - `@tibeb-ui/overlays`: Popover, Drawer, ContextMenu and AlertDialog follow `PortalContainerProvider`.
  - `@tibeb-ui/charts`: line series take `dashed: true`, for a comparison such as the previous period
    or a target; their legend and tooltip keys are dashed too, so they aren't told apart by color
    alone. `seriesShape` and the `SeriesShape` type are exported for custom legends.

- 4a562fd: Phase 5, the dashboard engine: one configuration becomes a complete application shell.

  - `@tibeb-ui/dashboard` (new):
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
  - `@tibeb-ui/themes`: `useOptionalTheme` returns the theme context, or null outside a
    `ThemeProvider`.
  - `@tibeb-ui/overlays`: `CommandDialog` accepts a `container` for its portal, so a scoped theme
    reaches the palette.

### Patch Changes

- Updated dependencies [4a562fd]
- Updated dependencies [e7045d2]
- Updated dependencies [4a562fd]
- Updated dependencies [4a562fd]
- Updated dependencies [4a562fd]
- Updated dependencies [4a562fd]
- Updated dependencies [4a562fd]
- Updated dependencies [4a562fd]
- Updated dependencies [4a562fd]
- Updated dependencies [4a562fd]
- Updated dependencies [4a562fd]
- Updated dependencies [4a562fd]
- Updated dependencies [4a562fd]
- Updated dependencies [4a562fd]
  - @tibeb-ui/ui@0.2.0
  - @tibeb-ui/overlays@0.2.0
  - @tibeb-ui/navigation@0.2.0
  - @tibeb-ui/themes@0.2.0
  - @tibeb-ui/hooks@0.2.0
  - @tibeb-ui/sound@0.2.0
  - @tibeb-ui/utils@0.2.0
  - @tibeb-ui/core@0.2.0
