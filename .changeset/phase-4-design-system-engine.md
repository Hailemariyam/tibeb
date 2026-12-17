---
"@tibeb/core": minor
"@tibeb/themes": minor
"@tibeb/ui": minor
"@tibeb/forms": minor
"@tibeb/editor": minor
"@tibeb/charts": minor
---

Phase 4, the design system engine: a type scale and border width from the theme, custom modes,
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
