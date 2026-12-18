# @tibeb-ui/overlays

## 0.2.0

### Minor Changes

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

- 4a562fd: Phase 3, first slice: overlays, forms, stepper and interface sounds.

  - `@tibeb-ui/ui` adds `Field` (with `FieldLabel`, `FieldDescription`, `FieldError`,
    `FieldControl`); Input, Textarea, Checkbox, Switch, RadioGroup, Slider and Select pick up its
    wiring. Also `SoundToggle` and `useOverlayState`. Button gains a `sound` prop.
  - New `@tibeb-ui/overlays`: Popover, Drawer, ConfirmDialog / `useConfirm()`, and a cmdk-based
    Command palette with `CommandDialog`. Dialogs without a trigger return focus to where it was.
  - New `@tibeb-ui/forms`: `Form`, `FormField`, `FormErrorSummary`, `FormSubmit`, `useZodForm` and
    `MultiStepForm`, built on React Hook Form and Zod (peer dependencies).
  - `@tibeb-ui/navigation` adds Stepper.
  - `@tibeb-ui/hooks` adds `useKeyboardShortcut` and `formatShortcut`.
  - `@tibeb-ui/themes` adds `bg-<tone>-hover` (computed per theme so hovering never lowers text
    contrast) and `bg-<tone>-soft-hover`, both covered by `checkThemeContrast`. Buttons use them.
  - New `@tibeb-ui/sound`: opt-in synthesized sounds. Inside a `SoundProvider`, buttons tap,
    toggles tick, overlays open and close, toasts chime by tone, confirmations and failed submits
    sound their outcome. Users can mute with `SoundToggle`; the choice persists.
  - `@tibeb-ui/feedback`: toasts accept a `sound` option.

- 4a562fd: Phase 3, second slice: date pickers and advanced inputs.

  - `@tibeb-ui/forms` adds `Calendar`, `DatePicker` and `DateRangePicker` (with presets) on React
    DayPicker; `Combobox` with server search; `MultiSelect`; `OTPInput` on input-otp; and
    `FileUploader` with type, size and count checks and per-file progress and errors. All join
    `Field` and `FormField`, play interface sounds, and submit with native forms through `name`.
    `@tibeb-ui/forms` now depends on `@tibeb-ui/overlays`; import its styles too.
  - Day buttons are named with the number they show ("December 1, 2026", not "1st"), so speech
    users can say what they see (WCAG 2.5.3).
  - `@tibeb-ui/overlays`: `Popover` takes `openSound` and `closeSound`, and `CommandItem` takes
    `sound`; `false` silences them.
  - `@tibeb-ui/ui`: `useOverlayState` accepts `false` for either sound.
  - `@tibeb-ui/utils` adds `formatFileSize`.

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

- 4a562fd: Settings pages.

  - `@tibeb-ui/pages`:
    - `SettingsPage`: settings in sections, as a list beside the content on wide screens and a
      scrolling row on narrow ones. Sections are routes (`href`) or state (`onSectionChange`).
    - `SettingsForm`: a card that is a form, with a Zod schema, Save and Discard, "Unsaved
      changes", and the saved values as the new starting point. `SettingsCard` and
      `SettingsRow` for settings that apply at once, and `DangerZone` for actions that can't be
      undone, each behind a confirmation.
    - Account security: `PasswordChangeForm`, `TwoFactorCard` and `SessionList`.
    - `NotificationMatrix`: topics by channel, saving each change on its own and changing back
      when saving fails. It restacks on narrow cards instead of scrolling sideways.
    - `ThemeOptionPicker`, `IntegrationList` (search, categories, connect, settings and
      disconnect), billing blocks (`PlanCard`, `UsageList`, `PaymentMethodCard`,
      `InvoiceHistory`) and `AvatarUpload` (type and size checks, preview, remove).
  - `@tibeb-ui/overlays`: `ConfirmDialog` takes `confirmText`, text people type before confirming;
    Enter in the box confirms once it matches.
  - `@tibeb-ui/ui`: a `Field` in a taller grid row keeps its label and control together at the top.

### Patch Changes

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
