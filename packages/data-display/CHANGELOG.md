# @tibeb-ui/data-display

## 0.2.0

### Minor Changes

- 4a562fd: The rest of the advanced component catalog: a rich text editor, color picker, cascading select,
  rating, navigation menu, tree view, virtualized list and image gallery.

  - New `@tibeb-ui/editor`: `RichTextEditor`, a self-hosted TinyMCE 8 loaded on demand (one lazy
    chunk, never Tiny Cloud) with `minimal`, `standard` and `full` toolbars. It follows the TIBEB
    theme in light and dark mode, takes its name and description from the surrounding Field,
    submits HTML through `name`, and shows a character counter with `maxLength`. The required
    `licenseKey` prop makes each app choose between TinyMCE's GPL (`"gpl"`) and a commercial key.
    Also exports `htmlToText`, `countCharacters` and `countWords`. Import
    `@tibeb-ui/editor/styles.css`.
  - `@tibeb-ui/forms`: `ColorPicker` and `ColorPickerPanel` with a keyboard-operable saturation and
    brightness area, hue and opacity sliders, a hex field, named swatches and an eye dropper where
    supported, plus `normalizeHex`, `hexToHsv`, `hsvToHex` and `describeColor`. `CascadingSelect`
    for hierarchies such as region / zone / woreda, with search across levels, `changeOnSelect`
    and `loadChildren`. `Rating` with whole or half stars on native radios, word labels and a
    read-only form.
  - `@tibeb-ui/navigation`: `NavigationMenu` and its parts on Radix, with a shared viewport for mega
    menus and `navigationMenuTriggerStyle`.
  - `@tibeb-ui/data-display`: `TreeView` (WAI-ARIA tree: roving focus, typeahead, single or
    tri-state multiple selection, lazy children), `VirtualizedList` on TanStack Virtual (measured
    rows, `scrollToIndex`, infinite loading with announcements) and `ImageGallery` (lazy
    thumbnails and a lightbox with keys, swipe, a thumbnail strip and focus return). Adds the
    `@tanstack/react-virtual` dependency.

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
