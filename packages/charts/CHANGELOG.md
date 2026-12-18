# @tibeb-ui/charts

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

- 4a562fd: Phase 4, the design system engine: a type scale and border width from the theme, custom modes,
  readable brand colors in dark mode, and right-to-left support.

  - `@tibeb-ui/core`: `ThemeTypography` gains `fontSize`, `fontWeight` and `letterSpacing`;
    `ThemeShape` gains `borderWidth`; `Theme` gains `customModes`; `ThemeMode` accepts custom mode
    names; new `BuiltInThemeMode` and `ThemeCustomMode` types.
    Migration: themes from `createTheme` need no change. A hand-built `Theme` object must add
    `customModes: {}`, `shape.borderWidth` and the three typography fields.
  - `@tibeb-ui/themes`:
    - `createTheme` accepts `typography.fontSize`, `fontWeight` and `letterSpacing`,
      `appearance.borderWidth` and `customModes` (for example a sepia mode built on light), and
      validates them.
    - New variables `--tb-font-size`, `--tb-font-weight`, `--tb-letter-spacing` and
      `--tb-border-width`. In `tailwind.css`, the `text-*` scale multiplies the base size and
      `border` / `divide-*` use the border width.
    - Custom modes: `ThemeProvider` sets `data-mode` and exposes `activeMode`, `ThemeScope` and
      `ThemeScript` accept them, `themeToCss` writes a `[data-mode]` block for each, and
      `checkThemeContrast` audits them. New `themePaletteNames`, `paletteTokens`,
      `paletteColorScheme` and `hasPalette` helpers.
    - Brand colors carried from `colors` into dark mode are now lightened just enough to read at
      4.5:1 on the dark background; `darkColors` still wins. New `ensureContrast` helper.
    - `isThemeMode` takes the custom mode names as an optional second argument.
  - `@tibeb-ui/ui`: `DirectionProvider` (sets `<html dir>` and gives Radix components the direction
    for arrow keys), `DirectionScope` and `useDirection`.
  - `@tibeb-ui/forms`: Calendar follows a right-to-left `DirectionProvider`, arrow keys included.
    One-time code boxes stay left to right.
  - `@tibeb-ui/editor`: RichTextEditor writes right to left with a mirrored toolbar when its element
    is right to left, follows custom modes, uses the theme's base font size and restarts when the
    direction changes.
  - `@tibeb-ui/charts`: the plot area stays left to right on right-to-left pages, so axis labels no
    longer overlap the bars; the tooltip follows the page direction.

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
  - @tibeb-ui/utils@0.2.0
  - @tibeb-ui/core@0.2.0
