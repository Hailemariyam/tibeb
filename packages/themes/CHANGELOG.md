# @tibeb/themes

## 0.2.0

### Minor Changes

- e7045d2: Phase 2 basic component library.

  - `@tibeb/ui` adds IconButton, Label, Input, Textarea, Checkbox, RadioGroup, Switch, Slider,
    Select, Avatar, Heading, Text, Separator, AspectRatio, Skeleton, Progress, Dialog,
    DropdownMenu and Tooltip.
  - New `@tibeb/navigation` package: Tabs, Breadcrumb and Pagination (with `getPaginationItems`).
  - New `@tibeb/feedback` package: Alert, and Toast with `<Toaster />` and the `toast()` API.
  - `@tibeb/themes/tailwind.css` adds motion utilities (`animate-fade-in`, `animate-scale-in`,
    `animate-toast-in`, …) and `bg-scrim`, overridable with `--tb-scrim`.

  Import the new packages' `styles.css` after `@tibeb/ui/styles.css` so Tailwind generates their
  classes.

- 4a562fd: Phase 3, first slice: overlays, forms, stepper and interface sounds.

  - `@tibeb/ui` adds `Field` (with `FieldLabel`, `FieldDescription`, `FieldError`,
    `FieldControl`); Input, Textarea, Checkbox, Switch, RadioGroup, Slider and Select pick up its
    wiring. Also `SoundToggle` and `useOverlayState`. Button gains a `sound` prop.
  - New `@tibeb/overlays`: Popover, Drawer, ConfirmDialog / `useConfirm()`, and a cmdk-based
    Command palette with `CommandDialog`. Dialogs without a trigger return focus to where it was.
  - New `@tibeb/forms`: `Form`, `FormField`, `FormErrorSummary`, `FormSubmit`, `useZodForm` and
    `MultiStepForm`, built on React Hook Form and Zod (peer dependencies).
  - `@tibeb/navigation` adds Stepper.
  - `@tibeb/hooks` adds `useKeyboardShortcut` and `formatShortcut`.
  - `@tibeb/themes` adds `bg-<tone>-hover` (computed per theme so hovering never lowers text
    contrast) and `bg-<tone>-soft-hover`, both covered by `checkThemeContrast`. Buttons use them.
  - New `@tibeb/sound`: opt-in synthesized sounds. Inside a `SoundProvider`, buttons tap,
    toggles tick, overlays open and close, toasts chime by tone, confirmations and failed submits
    sound their outcome. Users can mute with `SoundToggle`; the choice persists.
  - `@tibeb/feedback`: toasts accept a `sound` option.

- 4a562fd: Phase 4, the design system engine: a type scale and border width from the theme, custom modes,
  readable brand colors in dark mode, and right-to-left support.

  - `@tibeb/core`: `ThemeTypography` gains `fontSize`, `fontWeight` and `letterSpacing`;
    `ThemeShape` gains `borderWidth`; `Theme` gains `customModes`; `ThemeMode` accepts custom mode
    names; new `BuiltInThemeMode` and `ThemeCustomMode` types.
    Migration: themes from `createTheme` need no change. A hand-built `Theme` object must add
    `customModes: {}`, `shape.borderWidth` and the three typography fields.
  - `@tibeb/themes`:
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
  - `@tibeb/ui`: `DirectionProvider` (sets `<html dir>` and gives Radix components the direction
    for arrow keys), `DirectionScope` and `useDirection`.
  - `@tibeb/forms`: Calendar follows a right-to-left `DirectionProvider`, arrow keys included.
    One-time code boxes stay left to right.
  - `@tibeb/editor`: RichTextEditor writes right to left with a mirrored toolbar when its element
    is right to left, follows custom modes, uses the theme's base font size and restarts when the
    direction changes.
  - `@tibeb/charts`: the plot area stays left to right on right-to-left pages, so axis labels no
    longer overlap the bars; the tooltip follows the page direction.

- 4a562fd: Phase 5, the dashboard engine: one configuration becomes a complete application shell.

  - `@tibeb/dashboard` (new):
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
  - `@tibeb/themes`: `useOptionalTheme` returns the theme context, or null outside a
    `ThemeProvider`.
  - `@tibeb/overlays`: `CommandDialog` accepts a `container` for its portal, so a scoped theme
    reaches the palette.

### Patch Changes

- Updated dependencies [4a562fd]
- Updated dependencies [4a562fd]
- Updated dependencies [4a562fd]
- Updated dependencies [4a562fd]
  - @tibeb/hooks@0.2.0
  - @tibeb/core@0.2.0
