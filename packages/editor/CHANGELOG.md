# @tibeb-ui/editor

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
