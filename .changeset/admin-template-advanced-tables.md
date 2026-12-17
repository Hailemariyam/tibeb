---
"@tibeb/tables": minor
"@tibeb/dashboard": minor
"@tibeb/ui": minor
"@tibeb/overlays": patch
"@tibeb/charts": minor
---

Advanced data tables, a dashboard side panel and themed overlays everywhere, for the new admin
template (`templates/admin`, Aksum Atelier).

- `@tibeb/tables`:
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
- `@tibeb/dashboard`:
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
- `@tibeb/ui`: `PortalContainerProvider` and `usePortalContainer`. Dialog, DropdownMenu,
  Select and Tooltip render into the provided container unless given their own `container`.
- `@tibeb/overlays`: Popover, Drawer, ContextMenu and AlertDialog follow `PortalContainerProvider`.
- `@tibeb/charts`: line series take `dashed: true`, for a comparison such as the previous period
  or a target; their legend and tooltip keys are dashed too, so they aren't told apart by color
  alone. `seriesShape` and the `SeriesShape` type are exported for custom legends.
