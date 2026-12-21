# Architecture

Decisions made in Phase 1 and the reasons for them. Change a decision by editing this file in
the same pull request as the code.

## Toolchain

| Concern         | Choice                                                 | Why                                                                                            |
| --------------- | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| Package manager | pnpm 12 workspaces + catalog                           | Strict dependency isolation; one place (`pnpm-workspace.yaml`) pins every third-party version. |
| Orchestration   | Turborepo                                              | Cached, dependency-aware `build`, `lint`, `typecheck` and `test`.                              |
| Language        | TypeScript 6.0 (strict)                                | TypeScript 7 is released, but typescript-eslint supports `<6.1`. Revisit when it supports 7.   |
| Library build   | Plain `tsc` (one output file per module)               | No bundler dependency, perfect tree-shaking, and `"use client"` directives survive per file.   |
| Styling         | Tailwind CSS v4, CSS variables                         | Runtime theming without rebuilds; consumers generate only the classes they use.                |
| Tests           | Vitest + Testing Library + jsdom                       | Fast, Vite-native, tests run against package sources.                                          |
| End-to-end      | Playwright (system Chrome) + axe-core                  | WCAG 2.2 AA scans of every docs page in both modes and all presets, overlay keyboard flows.    |
| Lint            | ESLint 10 + typescript-eslint, React Hooks, jsx-a11y-x | `eslint-plugin-jsx-a11y-x` is the eslint-community fork that supports ESLint 10.               |
| Releases        | Changesets                                             | Independent package versions and generated changelogs.                                         |

The pnpm release-age policy is respected: dependencies newer than the minimum age are pinned to
the previous release rather than excluded from the check.

## Source and build resolution

Every package exports a custom condition first:

```json
"exports": {
  ".": {
    "@tibeb-ui/source": "./src/index.ts",
    "types": "./dist/index.d.ts",
    "import": "./dist/index.js"
  }
}
```

- **Inside the monorepo** (Vite dev server, Vitest, `tsc --noEmit`), the `@tibeb-ui/source`
  condition resolves packages to their TypeScript sources. Editing a package hot-reloads the docs,
  and tests and type checks never need a prior build.
- **Builds** (`tsconfig.build.json`) clear `customConditions`, so `tsc` resolves sibling packages
  through `dist/*.d.ts`. Turborepo builds dependencies first (`dependsOn: ["^build"]`).
- **Consumers** never set the condition and always get `dist/`.

Source files import siblings with `.js` extensions (NodeNext resolution), so the emitted ESM runs
in Node, Vite and Next.js without a bundler rewriting specifiers.

Turborepo's `transit` task makes `lint`, `typecheck` and `test` cache keys depend on the
sources of upstream packages, so a change in `@tibeb-ui/utils` invalidates `@tibeb-ui/ui`'s test cache.

## CSS distribution

TIBEB does not ship a precompiled stylesheet. Instead:

1. `@tibeb-ui/themes/tailwind.css` maps `--tb-*` variables to Tailwind theme keys
   (`bg-primary`, `h-control-md`, `p-card`, `rounded-lg`, `shadow-sm`, …).
2. Each UI package ships `styles.css` containing `@source "./src"`, which tells the consumer's
   Tailwind build to scan that package. Consumers add one `@import` per UI package.
3. Token values come from `ThemeProvider` at runtime, or from the generated
   `@tibeb-ui/themes/tokens.css` for CSS-only usage.

Components only use semantic utilities, so switching theme, mode, radius or density changes CSS
variables and nothing else.

## Theme engine

- `createTheme(options)` merges a preset with overrides and returns a fully resolved `Theme`
  (both modes, custom modes, typography, shape, density, layout). It derives readable
  foregrounds for any fill that is overridden without one, and carries brand colors into dark
  mode, lightened with `ensureContrast` until they read at 4.5:1 on the dark background.
- Typography tokens include a base font size (`--tb-font-size`) that the whole `text-*` scale
  multiplies, so one value resizes text without touching spacing. `--tb-border-width` drives
  Tailwind's default border width, so `border`, `border-t` and `divide-y` follow the theme.
- Custom modes (`customModes: { sepia: { base: "light", colors } }`) are extra palettes built on
  light or dark. `ThemeProvider` sets `data-mode` on `<html>` with the base mode's class, so
  `dark:` utilities keep working; `themeToCss` writes one `[data-mode]` block per custom mode.
- `themeToCss` serializes a theme. Light values apply to the selector and `.light` descendants;
  dark values apply to `.dark`, and custom modes to `[data-mode="<name>"]`. Every value is validated so theme config cannot inject CSS or
  markup into the generated `<style>` element.
- Soft tints (`bg-primary-soft`) and emphasis text (`text-primary-emphasis`) are derived with
  `color-mix` in `tailwind.css`. Emphasis mixes the tone toward the foreground, so it keeps AA
  contrast on the tint in both modes. The mix ratios are mirrored in `src/contrast.ts`.
- `checkThemeContrast` audits every token pairing the components rely on. The preset test suite
  runs it for all eleven presets in both modes; a preset that misses WCAG 2.2 AA fails CI.

## Dashboard engine

- `createDashboard(config)` validates a plain configuration (brand, layout, navigation, header
  tools, appearance, widgets, footer, labels) and resolves it: ids derived from hrefs and labels,
  icon names looked up in `icons`, external links detected, and `appearance` turned into a
  `Theme`. Errors name the problem (`[tibeb] createDashboard: …`), so a bad configuration fails
  on startup rather than rendering a broken shell.
- `DashboardShell` renders one of six layouts from `layout.type`: sidebar (expanded, collapsible
  or mini), horizontal, topbar with a second bar, split (a rail of sections beside a panel),
  full-width and custom. `DashboardProvider` holds the shared state, so a custom layout composes
  the same parts (`DashboardSidebar`, `DashboardHeader`, `NavTree`, `DashboardMain`,
  `DashboardMobileNav`).
- Framework-aware, backend-independent: the shell takes `currentPath` and either `onNavigate` or
  a router's `linkComponent`. It never fetches data or reads the URL itself, so it runs in any
  React router and in server-rendered pages.
- Responsive with container queries (`@container/dashboard`, `@container/page`,
  `@container/widgets`) rather than viewport breakpoints, so the shell fits a panel, a split view
  or a docs example as well as a full window. Below 48rem the navigation moves into a drawer.
- Active route detection picks the closest href match (exact beats prefix, deeper wins a tie)
  and gives breadcrumbs, open sections and the topbar's second bar one source of truth. Hidden
  items stay in that trail, so detail pages have breadcrumbs without menu entries.
- Access rules (`permission`, `roles`, `feature`) filter navigation, search, actions and
  widgets. They are presentation only: the server must authorize every request.
- Every overlay inside the shell (menus, selects, dialogs, popovers, tooltips, the command
  palette, the drawers) portals into the shell's root through `PortalContainerProvider` from
  `@tibeb-ui/ui`, so a `scopeTheme` reaches them, including those inside application pages. Widget layouts reconcile with the configuration, so widgets added
  later appear for people with saved layouts.

## Admin template

- `templates/admin` is an application, not a package: it is private, builds with Vite and
  exports `AdminApp` from source so the docs can embed it. Embedded, it scopes its theme, keeps
  the path in memory and leaves keyboard shortcuts to the host page; standalone, it keeps the
  path in the URL hash and gives its theme to `ThemeProvider`.
- Screens read and change data only through `AdminStore` (`src/state/store.tsx`). Orders go
  through an `OrdersAdapter` (list, listAll, get, summary, update, setStatus, remove, import),
  so paging, sorting and filtering run where the data lives. The in-memory adapter adds
  latency and can fail a request, which keeps loading, error and retry states honest.
- Dialogs that people may want to link to (`?new`, `?edit=id`, `?invite`) are driven by the
  query string. `DashboardMain` treats a query-only change as the same page.
- Sample data is generated from a seed relative to "now", so screenshots and tests are
  deterministic when "now" is fixed.

## Pages and layouts

- `@tibeb-ui/pages` holds complete pages; `@tibeb-ui/layouts` holds the frames around them. A page
  never assumes its frame, so a login page works in `AuthLayout`, a dialog or an app's own
  shell.
- Pages are backend-free. Each action is an async callback with a typed payload: resolving
  moves the page on, throwing an `Error` shows its message (in the form's submit error or a
  status line). Pages never store tokens, call an API or read the URL; one-time code and
  lockout timing come from the app (`resendCooldown`, `unlockAt`).
- Navigation goes through `LinkProvider` in `@tibeb-ui/ui`: its `linkComponent` receives `href`
  and every anchor prop. `Link` renders it (or a plain anchor without a provider), and
  button-styled links use `<Button asChild><Link unstyled>`, so a client router handles every
  link. Pages, blocks and layouts share this one provider; the dashboard shell keeps its own
  `linkComponent` option because its configuration also drives active-route detection.
- Every string is in a `labels` prop with exported defaults, for translation and rewording.
- Layouts use container queries (`@container/auth`, `@container/status`), so they fit a docs
  example or a split view as well as a full window. Page and layout roots are `w-full`,
  because an element with inline-size containment has no intrinsic width of its own.
- `@tibeb-ui/blocks` holds full-width website sections. Each is a `Section`: a `section` named by
  its heading (so a region landmark), with a `tone` band and a `@container/section`, so blocks
  respond to their own width. Blocks take content and data, never fetch; actions are links
  (through `LinkProvider`) or callbacks such as `onSubscribe` and a plan's `onSelect`.
- Decoration stays clear of text: no glows or fills behind text on primary panels, and the
  hero glow fades out above the text below the title. A tint lowers contrast that themes only
  guarantee against the plain background, and automated checks cannot measure gradients.
  Actions on primary panels use the `inverse` Button variant.
- Website pages (`WebsitePage`, `@container/page`) follow the same rules. Lists such as the
  blog and careers pages filter on the client by default; the blog's `manual` mode hands
  search, category and page to the app, which passes back one page with `totalPosts`,
  `loading` and `error`.
- Application pages (`AppPage`, `@container/page`) sit inside an app's own shell. `CrudPage`
  wraps `DataTable`: the app passes rows (or one server page with `server`), a Zod form
  configuration, and `onCreate`, `onUpdate` and `onDelete`; a thrown error stays in the drawer
  or the delete dialog. `DetailPage` lays out the summary, tabs and side panels, and
  `ActivityFeed`, `RelatedList` and `AttachmentList` fill its tabs.
- `AnalyticsPage` reports an `AnalyticsPeriod` (`{ preset, range, comparison }`) and shows
  the figures passed back; metrics take `value` and `previous`, and the page works out the
  change. Periods are local calendar days (`isoDate` for API parameters). `loading` is the
  first load (placeholders); `updating` keeps the current figures, marks them busy and notes
  "Updating…" in the period line, a status region, instead of dimming text.
- `SettingsPage` shows one section at a time from `sections` (routes with `href`, or state with
  `onSectionChange`). Its blocks save in two ways: `SettingsForm` collects changes and saves
  them together (`onSave`; the saved values become the new baseline), while `SettingsRow`,
  `NotificationMatrix` and `IntegrationList` apply each change at once, showing it before the
  callback resolves and changing back if it throws. Tables that would scroll sideways on a
  narrow card (`NotificationMatrix`, `InvoiceHistory`) restack with container queries instead.
- `ProfilePage` and `DetailPage` share the tabs-and-side-column body, the "More actions" menu and
  the load error (`RecordBody`, `ActionsMenu`, `LoadError` in `app/detail-page.tsx`, internal).
  The profile's local time comes from `Intl` (`timeZoneName: "longOffset"`), compared with the
  viewer's offset; an unknown zone leaves the line out.
- Focus after a drawer or dialog closes goes to the control that opened it; when that row or
  card is gone (after a delete), it goes to the results region (`data-slot="data-table-results"`,
  `tabIndex={-1}`), then to the page heading. `ConfirmDialog` and `DrawerContent` take
  `onCloseAutoFocus` for this. When an action re-enables the control that should take focus,
  the state update is flushed (`flushSync`) first, because a disabled element cannot be focused.
- `DataTable`'s grid view renders `renderCard` for each row in a list named by the caption,
  with a sort menu and a select-all checkbox in place of the column headers. Search, facets,
  selection and pagination are shared with the table view, so switching keeps the state.
- Grids in pages and blocks set a column template (`grid-cols-1` at the smallest size): a
  grid without one sizes its column to the widest child's minimum width, so long tab lists or
  skeletons push the page past a narrow viewport.
- When a submit replaces a form with a confirmation, focus moves to the confirmation
  (`tabIndex={-1}`), because the focused button no longer exists. In-page links (table of
  contents, "Apply now") focus their target and scroll to it; `syncHash={false}` leaves the
  URL alone for apps whose router owns the hash.
- Dates are `Date` objects or ISO strings. Date-only strings such as `2026-12-01` are read as
  local dates, so a post never shows the day before in time zones west of UTC.

## Accessibility baseline

- Lint: `jsx-a11y-x` recommended rules on every React package and app.
- Contrast: automated audit of all presets (text 4.5:1, control outlines and focus rings 3:1).
- Focus: components use `outline` with the `ring` token, which also works in forced-colors mode.
- Motion: transitions are removed and spinners slow down under `prefers-reduced-motion`.
- Direction: components use logical properties (`ps-`, `me-`, `start-`) and flip directional
  icons with `rtl:rotate-180`. `DirectionProvider` (in `@tibeb-ui/ui`) sets `<html dir>` and gives
  Radix components the direction for arrow keys; custom keyboard handlers read
  `getComputedStyle(element).direction`. Every docs page is scanned right to left in e2e.

## Security notes

- Theme values are validated before they reach a `<style>` element.
- `getThemeScript` serializes only JSON configuration and escapes `<`.
- Only the mode preference (light, dark, system or a custom mode name) is stored in
  `localStorage`, and it is validated against the theme before use.
