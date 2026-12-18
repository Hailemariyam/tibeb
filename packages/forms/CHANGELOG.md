# @tibeb-ui/forms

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
- Updated dependencies [4a562fd]
- Updated dependencies [4a562fd]
- Updated dependencies [4a562fd]
- Updated dependencies [4a562fd]
  - @tibeb-ui/ui@0.2.0
  - @tibeb-ui/overlays@0.2.0
  - @tibeb-ui/navigation@0.2.0
  - @tibeb-ui/hooks@0.2.0
  - @tibeb-ui/sound@0.2.0
  - @tibeb-ui/utils@0.2.0
  - @tibeb-ui/core@0.2.0
