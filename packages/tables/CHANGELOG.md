# @tibeb-ui/tables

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

- 4a562fd: Phase 3, final slice: the Ethiopian calendar, time picker, context menu, data tables, charts,
  kanban board and timeline.

  - `@tibeb-ui/forms`: `Calendar`, `DatePicker` and `DateRangePicker` take `calendar="ethiopic"` for
    an Ethiopian calendar grid (Amharic months, Geʽez or Latin digits, Amharic day labels); the
    value is still a `Date`. Month names follow CLDR, matching `formatDate`. New `TimePicker` with
    typed times ("930", "2:15 pm") and the `parseTime`, `formatTime`, `timeToMinutes` and
    `minutesToTime` helpers. `Combobox` takes an `icon`. Adds the `@daypicker/ethiopic` dependency.
  - `@tibeb-ui/overlays`: `ContextMenu` and its parts, with menu sounds.
  - New `@tibeb-ui/tables`: `DataTable` on TanStack Table 8 with sorting, global search, facet filters
    with counts, pagination, column visibility, row selection and bulk actions; sorting and
    result counts are announced.
  - New `@tibeb-ui/charts`: `LineChart`, `AreaChart`, `BarChart`, `ComposedChart`, `DonutChart` and
    `PieChart` on Recharts 3. Colours come from a validated categorical palette
    (`--tb-chart-1` … `--tb-chart-8`, with separate dark steps) and follow each series, not its
    rank. Every chart has a legend for two or more series, a keyboard tooltip, round axis ticks and
    a table view. Import `@tibeb-ui/charts/styles.css`.
  - New `@tibeb-ui/data-display`: `KanbanBoard` on dnd-kit with pointer, keyboard and menu moves and
    screen reader announcements; `Timeline` for activity feeds and progress; `StatCard`.

- 4a562fd: Analytics pages, a segmented control and change indicators.

  - `@tibeb-ui/pages`:
    - `AnalyticsPage`: a report for any period. Preset buttons (7D, 30D, 90D, 12M) and a
      calendar for a custom range, compared with the previous period, the same period last year
      or nothing. Headline figures show their change, worked out from `value` and `previous`
      (as a percentage, or in points for rates). Highlights, export actions that receive the
      period, "Updated 5 minutes ago" with Refresh, and loading, updating and error states. The
      page reports each period through `onPeriodChange` and never fetches, so any data source
      fits.
    - Building blocks that also work on their own: `PeriodFilter`, `MetricGrid`,
      `BreakdownList` (a ranked list with bars, shares and changes), `AnalyticsSummary` and
      `AnalyticsSection` (a titled panel for report tables).
    - Period helpers: `createPeriod`, `comparisonRange`, `lastDays`, `lastMonths`, `eachDay`,
      `daysInRange`, `isoDate`, `formatRange` and `defaultPeriodPresets`.
  - `@tibeb-ui/ui`: `SegmentedControl`, a row of options side by side built from native radio
    buttons, with sizes, full width, disabled options and `Field` support.
  - `@tibeb-ui/data-display`: `DeltaIndicator` shows a change with an arrow and a sign, colored by
    whether it is good; `relativeChange` works out the fraction from two figures. `StatCard`
    uses it, and its `delta` takes a `format`, such as points.
  - `@tibeb-ui/tables`: `DataTable` takes `pagination={false}` to show every row of a short report
    table without paging controls.

- 4a562fd: Application pages for managing records, and a card grid for data tables.

  - `@tibeb-ui/pages`:
    - `CrudPage`: a list of records with search, filters, sorting, paging, export and an
      optional card grid. Records are created and edited in a drawer form (`form` with a Zod
      schema), and deleted after confirmation, one at a time or in bulk. It has empty, loading
      and error states. Each change is an async callback; throw an Error to show its message.
      After a record is deleted, focus moves to the list instead of the page body.
    - `DetailPage`: one record, with a header (status, actions, a "More actions" menu with
      delete after confirmation), a summary strip, tabs, a side column, and loading and error
      states.
    - Record sections that work on their own: `DetailPanel` (labelled values with copy
      buttons), `RelatedList`, `ActivityFeed` (with "Show earlier activity") and
      `AttachmentList` (upload, open, and remove after confirmation).
    - `AppPage` and `AppPageHeader`: the frame and header (breadcrumbs, title, status,
      actions) for application pages.
    - The package now depends on `@tibeb-ui/tables`, `@tibeb-ui/overlays` and `@tibeb-ui/data-display`.
      Import their `styles.css` too.
  - `@tibeb-ui/tables`: DataTable grid view. With `renderCard` it shows a Table/Grid switch
    (`view`, `defaultView`, `onViewChange`), and in grid view a Sort menu and a labelled
    select-all box. Search, filters, selection, paging and export work in both views. The
    table now fills its container's width, and the rows-per-page menu always offers the current
    page size.
  - `@tibeb-ui/overlays`: `ConfirmDialog` takes `onCloseAutoFocus`, to place focus when the element
    that opened it is gone.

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
  - @tibeb-ui/ui@0.2.0
  - @tibeb-ui/hooks@0.2.0
  - @tibeb-ui/sound@0.2.0
  - @tibeb-ui/utils@0.2.0
  - @tibeb-ui/core@0.2.0
