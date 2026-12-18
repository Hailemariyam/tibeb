# @tibeb-ui/ui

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

- e7045d2: Phase 2 basic component library.

  - `@tibeb-ui/ui` adds IconButton, Label, Input, Textarea, Checkbox, RadioGroup, Switch, Slider,
    Select, Avatar, Heading, Text, Separator, AspectRatio, Skeleton, Progress, Dialog,
    DropdownMenu and Tooltip.
  - New `@tibeb-ui/navigation` package: Tabs, Breadcrumb and Pagination (with `getPaginationItems`).
  - New `@tibeb-ui/feedback` package: Alert, and Toast with `<Toaster />` and the `toast()` API.
  - `@tibeb-ui/themes/tailwind.css` adds motion utilities (`animate-fade-in`, `animate-scale-in`,
    `animate-toast-in`, …) and `bg-scrim`, overridable with `--tb-scrim`.

  Import the new packages' `styles.css` after `@tibeb-ui/ui/styles.css` so Tailwind generates their
  classes.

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

- 4a562fd: Phase 6 begins: ready-made authentication and error pages, the frames around them, and the
  pieces they are built from.

  - New `@tibeb-ui/layouts`:
    - `AuthLayout` in three variants: `split` (form beside a brand panel from 48rem, which can
      sit at either end), `centered` (a card) and `simple`. `AuthQuote` and `AuthHighlights`
      fill the brand panel.
    - `StatusLayout` for standalone error, maintenance and offline pages.
    - Both respond to their own width and can drop their landmarks (`landmark={false}`) when
      embedded.
  - New `@tibeb-ui/pages`:
    - The ten authentication pages: `LoginPage`, `RegisterPage`, `ForgotPasswordPage`,
      `ResetPasswordPage`, `OtpVerificationPage`, `TwoFactorPage`, `EmailVerificationPage`,
      `SessionExpiredPage`, `AuthErrorPage` and `AccountRecoveryPage`.
    - Error pages: `ErrorPage`, plus `NotFoundPage`, `ForbiddenPage`, `ServerErrorPage`,
      `MaintenancePage` and `OfflinePage` presets.
    - Every page is backend-free. Actions are typed async callbacks: resolve to continue, throw
      to show the message. Every string is in `labels`, with exported defaults.
    - Helpers: `maskEmail`, `maskPhone`, `ResendButton`, `AuthHeader`, `AuthProviderButtons` and
      `AuthFormError`.
  - `@tibeb-ui/ui`: `LinkProvider` connects every TIBEB link, button-styled ones included, to your
    router's `linkComponent`; `Link` renders it as a text link or `unstyled`, and
    `useLinkComponent` reads it.
  - `@tibeb-ui/forms`: `PasswordInput` (show/hide toggle, Caps Lock warning), `PasswordStrength` (a
    meter with a requirements checklist), `checkPassword` and `defaultPasswordRules`.
  - `@tibeb-ui/hooks`: `useCountdown` (resend cooldowns), `useNow` (a shared ticking clock) and
    `useOnlineStatus`.

- 4a562fd: Website building blocks and a website frame, enough to build a complete landing page.

  - New `@tibeb-ui/blocks`:
    - `Section` and `SectionHeader`: the frame every block uses, with a `tone` band
      (`default`, `muted`, `primary`) and a content `width`.
    - `HeroSection` (centered, or split beside media) and `HeroBadge`.
    - `FeatureSection` (two to four columns, plain or cards), `FeatureHighlight`,
      `StatsSection` and `LogoCloud`.
    - `PricingSection` with a billing-period switch (controlled or not), `PricingCard`, and
      `PlanComparison`, a feature-by-plan table. Prices are formatted for any currency and
      locale; a plan's action is a link or an `onSelect` callback.
    - `TestimonialSection` (grid or featured), `FaqSection` (native `details`, optionally one
      open at a time), `CtaSection`, `NewsletterForm` and `NewsletterSection`.
  - `@tibeb-ui/layouts`: `SiteLayout` (skip link and main landmark), `SiteHeader` (marks the current
    page; links fold into a menu below 48rem) and `SiteFooter` (link columns, social links,
    legal line). `isCurrentLink` is exported for custom navigation.
  - `@tibeb-ui/ui`: Button `inverse` variant, for actions on a primary-colored panel.

- 4a562fd: Website pages for company and product sites. Each page takes typed data and async callbacks:
  saving, sending and loading stay in your app.

  - `@tibeb-ui/pages`:
    - `ContactPage`: a validated form (topics, company, phone, privacy consent), contact
      channels and office addresses. After sending, focus moves to the confirmation.
    - `BlogPage`: category filter, search and pagination, done on the client or, with
      `manual`, by your API (with `loading`, `error` and `onRetry`). `PostCard` and `PostMeta`
      are exported for custom lists.
    - `ArticlePage`: header, cover, a table of contents that follows the reader, a copy-link
      button, tags and related posts.
    - `CareersPage`, with search, department and location filters and openings grouped by
      department, and `JobPostingPage`, with the role, its details and an application form with
      a CV upload.
    - `LegalPage`: numbered sections, a contents list, links between documents and a print
      button.
    - Shared helpers: `WebsitePage`, `PageIntro`, `TableOfContents` and `formatDate`.
      Date-only strings (`2026-12-01`) are read as local dates.
  - `@tibeb-ui/blocks`: `TeamSection`, `MilestonesSection` (a timeline) and `PortfolioSection`
    (filterable case studies).
  - `@tibeb-ui/ui`: `Prose`, which styles rich text such as articles and policies.
  - `@tibeb-ui/feedback`: `EmptyState`, for empty lists and searches with no results.
  - `@tibeb-ui/hooks`: `useScrollSpy`, which reports the section being read.

### Patch Changes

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

- Updated dependencies [4a562fd]
- Updated dependencies [4a562fd]
- Updated dependencies [4a562fd]
- Updated dependencies [4a562fd]
- Updated dependencies [4a562fd]
  - @tibeb-ui/hooks@0.2.0
  - @tibeb-ui/sound@0.2.0
  - @tibeb-ui/utils@0.2.0
  - @tibeb-ui/core@0.2.0
