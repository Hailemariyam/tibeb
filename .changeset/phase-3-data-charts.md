---
"@tibeb/forms": minor
"@tibeb/overlays": minor
"@tibeb/tables": minor
"@tibeb/charts": minor
"@tibeb/data-display": minor
---

Phase 3, final slice: the Ethiopian calendar, time picker, context menu, data tables, charts,
kanban board and timeline.

- `@tibeb/forms`: `Calendar`, `DatePicker` and `DateRangePicker` take `calendar="ethiopic"` for
  an Ethiopian calendar grid (Amharic months, Geʽez or Latin digits, Amharic day labels); the
  value is still a `Date`. Month names follow CLDR, matching `formatDate`. New `TimePicker` with
  typed times ("930", "2:15 pm") and the `parseTime`, `formatTime`, `timeToMinutes` and
  `minutesToTime` helpers. `Combobox` takes an `icon`. Adds the `@daypicker/ethiopic` dependency.
- `@tibeb/overlays`: `ContextMenu` and its parts, with menu sounds.
- New `@tibeb/tables`: `DataTable` on TanStack Table 8 with sorting, global search, facet filters
  with counts, pagination, column visibility, row selection and bulk actions; sorting and
  result counts are announced.
- New `@tibeb/charts`: `LineChart`, `AreaChart`, `BarChart`, `ComposedChart`, `DonutChart` and
  `PieChart` on Recharts 3. Colours come from a validated categorical palette
  (`--tb-chart-1` … `--tb-chart-8`, with separate dark steps) and follow each series, not its
  rank. Every chart has a legend for two or more series, a keyboard tooltip, round axis ticks and
  a table view. Import `@tibeb/charts/styles.css`.
- New `@tibeb/data-display`: `KanbanBoard` on dnd-kit with pointer, keyboard and menu moves and
  screen reader announcements; `Timeline` for activity feeds and progress; `StatCard`.
