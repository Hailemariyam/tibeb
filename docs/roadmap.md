# Roadmap

| Phase | Scope                         | Status                                         |
| ----- | ----------------------------- | ---------------------------------------------- |
| 1     | Foundation                    | **Complete**                                   |
| 2     | Basic component library       | **Complete**                                   |
| 3     | Advanced component library    | **Complete**                                   |
| 4     | Design system engine          | **Complete**                                   |
| 5     | Dashboard engine              | **Complete**                                   |
| 6     | Page and block library        | **Complete**                                   |
| 7     | Industry templates            | Started: admin template (`templates/admin`)    |
| 8     | Documentation and playground  | Partly delivered: docs site with live examples |
| 9     | CLI and project generator     | Planned                                        |
| 10    | Stabilization and 1.0 release | Planned                                        |

## Phase 1 deliverables

- [x] Repository, pnpm workspaces with a version catalog, Turborepo pipeline
- [x] Strict TypeScript presets, ESLint (hooks + accessibility), Prettier, Vitest preset
- [x] Tailwind CSS v4 integration and CSS distribution strategy
- [x] Package conventions and package output verification
- [x] Theme foundation: tokens, 10 presets, `createTheme`, light/dark/system, scoped themes,
      flash-free mode script, automated WCAG contrast audit
- [x] Core architecture: `@tibeb-ui/core`, `@tibeb-ui/utils`, `@tibeb-ui/hooks`
- [x] Initial documentation application
- [x] CI workflow and Changesets

## Phase 2 deliverables

Each component has a typed API, tests, a documentation page and live examples.

- [x] Actions (`@tibeb-ui/ui`): Button, IconButton
- [x] Forms (`@tibeb-ui/ui`): Label, Input, Textarea, Checkbox, RadioGroup, Switch, Slider, Select
- [x] Data display (`@tibeb-ui/ui`): Avatar, Badge, Card, Heading, Text
- [x] Layout (`@tibeb-ui/ui`): Separator (also the divider), AspectRatio
- [x] Feedback: Spinner, Skeleton, Progress (`@tibeb-ui/ui`); Alert, Toast (`@tibeb-ui/feedback`)
- [x] Overlays (`@tibeb-ui/ui`): Dialog, DropdownMenu, Tooltip
- [x] Basic navigation (`@tibeb-ui/navigation`): Tabs, Breadcrumb, Pagination
- [x] Motion tokens and a scrim color in `@tibeb-ui/themes/tailwind.css`
- [x] End-to-end tests (Playwright + axe): WCAG 2.2 AA scan of every docs page in light and dark
      mode, rendered contrast for all ten presets, keyboard flows for overlays, no horizontal
      scrolling at 360px

## Phase 3 deliverables

Delivered so far, each with tests, a documentation page and live examples:

- [x] `Field` in `@tibeb-ui/ui`: label, hint, error and required wiring that TIBEB controls pick up
- [x] Overlays (`@tibeb-ui/overlays`): Popover, Drawer, ConfirmDialog with async handling and
      `useConfirm()`, Command / CommandDialog (command palette, used for the docs search)
- [x] Forms (`@tibeb-ui/forms`): `Form`, `FormField`, `FormErrorSummary`, `FormSubmit`,
      `useZodForm`, `MultiStepForm`
- [x] Navigation: Stepper (container-query responsive)
- [x] Hooks: `useKeyboardShortcut`, `formatShortcut`
- [x] Sound (`@tibeb-ui/sound`): synthesized interaction and feedback sounds played by components,
      `SoundProvider`, `useSound()`, `SoundToggle`
- [x] Themes: `-hover` and `-soft-hover` tone tokens, included in the contrast audit
- [x] Dates (`@tibeb-ui/forms`): Calendar, DatePicker, DateRangePicker with presets, on React
      DayPicker; the docs show the Ethiopian calendar date beside the Gregorian one
- [x] Selection and input (`@tibeb-ui/forms`): Combobox (with server search), MultiSelect,
      OTPInput, FileUploader (validation, per-file progress and errors)
- [x] Utils: `formatFileSize`

- [x] Ethiopian calendar grid: `calendar="ethiopic"` on Calendar, DatePicker and
      DateRangePicker (`@daypicker/ethiopic`), with Amharic month names and day labels
- [x] TimePicker (`@tibeb-ui/forms`) with typed times; ContextMenu (`@tibeb-ui/overlays`)
- [x] Tables (`@tibeb-ui/tables`): DataTable on TanStack Table with sorting, search, facet filters,
      pagination, column visibility, row selection and bulk actions, announced to screen readers
- [x] Charts (`@tibeb-ui/charts`): LineChart, AreaChart, BarChart, ComposedChart, DonutChart and
      PieChart on Recharts, with a validated colour-blind-safe palette (`--tb-chart-1…8`), table
      views and keyboard tooltips
- [x] Data display (`@tibeb-ui/data-display`): KanbanBoard on dnd-kit (pointer, keyboard and menu
      moves, announced), Timeline, StatCard

The rest of the advanced component catalog (PRD §5.2):

- [x] Rich text editor (new `@tibeb-ui/editor`): a self-hosted TinyMCE 8 that follows the theme in
      light and dark mode, joins Field and native forms, and counts characters and words in any
      script. The app chooses its TinyMCE license with the required `licenseKey` prop
- [x] Forms (`@tibeb-ui/forms`): ColorPicker and ColorPickerPanel (keyboard 2D area, hue and
      opacity sliders, hex field, named swatches), CascadingSelect (level-by-level drilling,
      search across levels, lazy levels), Rating (native radios, half stars, read-only image)
- [x] Navigation (`@tibeb-ui/navigation`): NavigationMenu with a shared viewport for mega menus
- [x] Data display (`@tibeb-ui/data-display`): TreeView (WAI-ARIA tree with tri-state checkboxes and
      lazy children), VirtualizedList (TanStack Virtual, measured rows, infinite loading,
      announced pages), ImageGallery (lightbox with keys, swipe and focus return)

## Phase 4 deliverables

Acceptance: a consuming application changes its design system without editing components. The
docs site proves it end to end: the theme builder applies a brand, type size and border width to
every page, and the e2e suite checks the result.

- [x] Theme configuration: `createTheme` with presets, appearance, colors, dark colors,
      typography, layout and custom modes; every value validated before it reaches CSS
- [x] Design tokens and CSS variables: new `--tb-font-size`, `--tb-font-weight`,
      `--tb-letter-spacing` and `--tb-border-width`. Tailwind's `text-*` scale multiplies the base
      size, and `border` / `divide-*` use the border width
- [x] Light, dark, system and custom modes: named palettes built on light or dark
      (`data-mode`), supported by `ThemeProvider`, `ThemeScope`, `ThemeScript` and the contrast
      audit
- [x] Theme presets: the ten presets, each passing the audit in both modes
- [x] Brand customization: brand colors carried into dark mode are lightened with
      `ensureContrast` until readable; the docs theme builder previews, audits, exports
      (TypeScript and CSS) and applies a brand to the whole site
- [x] Typography: base size, body weight and letter spacing alongside families, heading weight,
      heading tracking and line height
- [x] Density and radius: unchanged scales, now editable in the theme builder with elevation and
      border width
- [x] RTL support: `DirectionProvider`, `DirectionScope` and `useDirection` in `@tibeb-ui/ui`;
      Calendar, the rich text editor (content and toolbar) and charts follow the direction;
      one-time codes, color areas and code stay left to right; an e2e pass runs every page right
      to left (axe and no sideways overflow) and checks arrow keys

## Phase 5 deliverables

Acceptance: the same dashboard engine powers multiple applications through configuration alone.
The docs run a lending back office (sidebar), a restaurant point of sale (topbar), a freight
operator (split navigation), a school (every layout from one navigation), a support desk
(custom) and a clinic (phone width) on one `DashboardShell`; e2e tests drive them.

- [x] New package `@tibeb-ui/dashboard`: `createDashboard` validates and resolves a serializable
      configuration (icon names, ids, external links, theme from `appearance`)
- [x] Sidebar layouts: expanded, collapsible (Ctrl/⌘+B, remembered with `storageKey` or
      controlled) and mini, with tooltips and flyouts for nested items
- [x] Horizontal layouts: header navigation with dropdowns, topbar with a section bar, split
      navigation with a vertical tab rail, full-width and custom layouts
- [x] Responsive navigation: container queries and a drawer below 48rem that returns focus to
      the new page, or to the menu button when nothing was chosen
- [x] Header: search and command palette (Ctrl/⌘+K) over pages and actions, theme switcher,
      workspace switcher, `headerActions`
- [x] Breadcrumbs and page titles: `DashboardPage` with breadcrumbs from active route detection,
      heading, description, actions and the document title from `brand.titleTemplate`
- [x] User menu: identity, links and sign out
- [x] Notification interface: unread count, mark read and mark all, relative times, live
      announcement and sound for new notifications
- [x] Navigation configuration: groups, nesting, icons, badges with spoken labels, external
      links, hidden items, collapsible sections, exact matching, search keywords
- [x] Dashboard widgets: `DashboardWidget` with loading, error (retry) and empty states;
      `WidgetGrid` and `WidgetCustomizer` to show, hide and reorder with buttons, persisted locally
      or on your server, reconciled when the configuration changes
- [x] Permission metadata: permissions (all), roles (any) and feature flags on groups, items,
      commands and widgets, with the reminder that hiding is not authorization
- [x] Also: `useOptionalTheme` in `@tibeb-ui/themes`, a `container` for `CommandDialog` in
      `@tibeb-ui/overlays`

## Admin template (ahead of Phases 6 and 7)

`templates/admin` (Aksum Atelier) is a complete admin application on the dashboard engine, and
the first consumer of every package together.

- [x] Screens: overview, analytics, orders, order detail, fulfillment board, products,
      customers, team, settings (general, profile, security, notifications, appearance,
      billing, integrations) and a not-found page
- [x] Live customizer: eight presets, light and dark, five layouts, sidebar mode, content width,
      density, corners and the side panel, remembered on the device
- [x] Data through a store and an orders adapter with realistic latency, errors and retry, so
      an API replaces the sample data in one place
- [x] `@tibeb-ui/tables`: server mode, CSV and JSON export, CSV import dialog, column reordering,
      density, error and retry, row click and a sticky header
- [x] `@tibeb-ui/dashboard`: a side panel (`aside`) beside the page or in a drawer
- [x] `@tibeb-ui/ui`: `PortalContainerProvider`, so overlays follow a scoped theme
- [x] Runs on its own (`pnpm --filter @tibeb-ui/template-admin dev`) and embedded in the docs,
      where the end-to-end suite checks it with axe in light, dark and right-to-left

## Phase 6 deliverables

Acceptance: page templates can be integrated into consuming applications and connected to
different data sources. Pages take typed async callbacks (resolve to continue, throw to show the
message) and render links through the app's router via `LinkProvider`; persistence and
authorization stay in the app. The docs connect them to in-memory data (CRUD, settings),
paged server responses (`CrudPage` `server`, the blog's `manual` mode), period queries
(`AnalyticsPage` `onPeriodChange`) and refusals from a pretend API (delete, password,
notification and export failures), and every page documents a "Connecting your data" pattern
with a query library. Each page has unit tests and e2e tests with axe scans in light and dark
mode and at phone width.

- [x] New package `@tibeb-ui/layouts`: `AuthLayout` (split with a brand panel, centered, simple;
      `AuthQuote`, `AuthHighlights`) and `StatusLayout`, responsive to their own width
- [x] New package `@tibeb-ui/pages`, authentication: login (email, username or phone; providers),
      registration (strength meter, terms), forgot and reset password, one-time code,
      two-step verification (app, SMS, backup code, trusted device), email verification,
      session expiration (unlock in place), authentication errors (lockout countdown,
      copyable details) and account recovery
- [x] Error pages: `ErrorPage` and not found, forbidden (request access), server error,
      maintenance (countdown) and offline (live connection status) presets
- [x] `@tibeb-ui/forms`: `PasswordInput` (show/hide, Caps Lock warning), `PasswordStrength` and
      `checkPassword`
- [x] `@tibeb-ui/hooks`: `useCountdown`, `useNow`, `useOnlineStatus`
- [x] `LinkProvider` and `Link` in `@tibeb-ui/ui`: one router connection for pages, blocks and
      layouts
- [x] New package `@tibeb-ui/blocks`: `Section` frame; hero; logo cloud; feature grid and
      highlight; stats; pricing with a billing-period switch and a plan comparison table;
      testimonials; FAQ; CTA and newsletter signup
- [x] Website frame in `@tibeb-ui/layouts`: `SiteLayout`, `SiteHeader` (mobile menu, current
      page) and `SiteFooter`
- [x] SaaS landing page example built only from blocks (docs: Pages → Landing page)
- [x] Website pages in `@tibeb-ui/pages`: contact (form, channels, offices), blog (filters,
      search, pagination, client or server data), article (table of contents, copy link,
      related posts), careers and job posting (application with CV upload), legal (numbered
      sections, contents, print)
- [x] Company blocks: team, milestones timeline and filterable portfolio; an about page example
      built from blocks (docs: Pages → About)
- [x] `Prose` in `@tibeb-ui/ui`, `EmptyState` in `@tibeb-ui/feedback`, `useScrollSpy` in
      `@tibeb-ui/hooks`
- [x] App pages in `@tibeb-ui/pages`: `AppPage` and `AppPageHeader` (breadcrumbs, status, meta,
      actions); `CrudPage` (search, facets, sorting, pagination, table or card grid, create
      and edit drawer on a Zod schema, delete confirmation, row and bulk actions, export,
      empty, loading and error states, client or server data); `DetailPage` (summary,
      tabs, information panels with copy buttons, side panels, actions menu, delete);
      `ActivityFeed`, `RelatedList` and `AttachmentList`
- [x] `DataTable` grid view (`renderCard`, table/grid switch, sort menu, card selection) and
      `ConfirmDialog` `onCloseAutoFocus`
- [x] Analytics pages in `@tibeb-ui/pages`: `AnalyticsPage` (preset and custom periods, comparison
      with the previous period or last year, headline figures with their change, highlights,
      export actions, refresh, loading, updating and error states), `PeriodFilter` and period
      helpers, `MetricGrid`, `BreakdownList`, `AnalyticsSummary` and `AnalyticsSection`
- [x] `SegmentedControl` in `@tibeb-ui/ui` (the admin template now uses it); `DeltaIndicator` and
      `relativeChange` in `@tibeb-ui/data-display`; `DataTable` `pagination={false}` for report
      tables
- [x] Settings pages in `@tibeb-ui/pages`: `SettingsPage` (sections as routes or state),
      `SettingsForm` (save, discard, unsaved changes), `SettingsCard`, `SettingsRow`,
      `DangerZone`, `PasswordChangeForm`, `TwoFactorCard`, `SessionList`,
      `NotificationMatrix`, `ThemeOptionPicker`, `IntegrationList`, `PlanCard`, `UsageList`,
      `PaymentMethodCard`, `InvoiceHistory` and `AvatarUpload`
- [x] `ConfirmDialog` `confirmText` (type a name to confirm, Enter confirms)
- [x] Profile pages in `@tibeb-ui/pages`: `ProfilePage` (cover, photo, status, local time with
      the difference from the viewer, stats, tabs, side column, loading and error states),
      `ProfileAbout`, `ContactPanel` and `ProfileCompleteness`; `RelatedList` items take `media`

## Design refresh (v0.3, started 2026-12-20)

Bring TIBEB to the polish of shadcn/ui and past it: the same calm visual language and docs
anatomy, while keeping TIBEB's guarantees (measured contrast, Ethiopic and RTL, versioned npm
packages) and its larger catalog. shadcn/ui is MIT licensed; styles are adapted, not copied
wholesale.

Stage 1, done:

- [x] `neutral` preset as the new default (Geist, near-black primary, quiet grays), passing the
      contrast audit in both modes; font stacks accept fontsource `"<Family> Variable"` names
- [x] Core components refined: Button (rounded-lg, press, `xs`/`icon-xs`, `data-variant`,
      `data-size`, quiet `secondary`), field focus halo with a ring-colored border, invalid
      halo, pill badges, menus and popovers, segmented tabs
- [x] Docs anatomy: header navigation, compact sidebar, "On this page" with scroll tracking,
      title with previous/next, Installation (pnpm/npm/yarn/bun tabs and the stylesheet chain)
      and Usage sections, previews with collapsible code, syntax highlighting, self-hosted fonts
- [x] Home page with a showcase of real components and the reasons to choose TIBEB

Stage 2, done:

- [x] Thirteen components shadcn has and TIBEB lacked: Accordion, Collapsible, Scroll Area,
      Toggle, Toggle Group, Button Group, Kbd (with a platform-aware `KbdShortcut`), Input Group,
      Native Select, Item, Table, Hover Card, Menubar. Sheet is TIBEB's Drawer, which already
      opens from any edge; search finds it as "sheet"
- [x] Keyboard focus rings fixed library-wide (Tailwind v4's `outline-none` silenced
      `focus-visible:outline-2`), with an end-to-end check that focus draws an outline
- [x] Menus: submenus fit small screens, shortcuts keep their key order right to left
- [x] Components index page (`/components`) with descriptions and a filter
- [x] Docs for agents: a Markdown version of every page generated from its source, `llms.txt`
      and `llms-full.txt`, and Copy page / View as Markdown / Open in Claude or ChatGPT on
      every page; search also matches other libraries' names (sheet, sonner, alert dialog)

Stage 3, done:

- [x] Resizable (react-resizable-panels) and Carousel (Embla), a composable Sidebar that
      collapses to icons or off-canvas and becomes a drawer on phones, and a Code Block with
      tabs, line numbers and highlighted lines
- [x] New package `@tibeb-ui/ai`: conversation log, messages, streaming-safe Markdown, prompt
      input with attachments and stop/retry, reasoning, tool calls, sources, suggestions
- [x] Galleries: Blocks with a resizable device preview, a Charts gallery, a Colors page that
      copies any token as a variable, Tailwind class, hex or OKLCH
- [x] A shadcn registry: every docs example installs with `npx shadcn add`, and every preset is
      a shadcn theme (`r/registry.json`, `@tibeb` namespace)
- [x] The rest of the catalog refined in the same language: forms extras and basic controls,
      data display, tables, charts, feedback, overlays, navigation, dashboard, pages

## Deferred from earlier phases

- Storybook: the custom docs site covers current needs. Revisit with the Phase 8 playground.
- Visual regression snapshots: the e2e suite checks accessibility and layout; pixel snapshots
  need a pinned rendering environment (CI container) to be stable.
- `tooling/tailwind`: not needed yet, because `@tibeb-ui/themes/tailwind.css` and per-package
  `styles.css` cover Tailwind setup.
