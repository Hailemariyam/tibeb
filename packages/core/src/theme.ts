/**
 * Theme interfaces shared by every TIBEB package.
 *
 * `@tibeb-ui/themes` implements these contracts; other packages depend only on the
 * types so they never need to know how a theme was produced.
 */

/** The modes every theme has. `system` follows the operating system setting. */
export type BuiltInThemeMode = "light" | "dark" | "system";

/**
 * A user preference: a built-in mode or the name of one of the theme's custom modes (for
 * example `"sepia"`). Custom names are checked against the theme at runtime.
 */
export type ThemeMode = BuiltInThemeMode | (string & {});

/** The mode actually applied after `system` has been resolved. */
export type ResolvedThemeMode = "light" | "dark";

/** Control sizing and spacing density. */
export type Density = "compact" | "comfortable" | "spacious";

/** Named corner radius scales. A raw CSS length is also accepted where `Radius` is used. */
export type RadiusPreset = "none" | "small" | "medium" | "large" | "xl";

/** A named radius preset or any CSS length such as `"0.625rem"`. */
export type Radius = RadiusPreset | (string & {});

/** How strongly surfaces are lifted from the page. */
export type Elevation = "flat" | "soft" | "raised";

/** Semantic color roles. Every component colors itself through these roles only. */
export interface ThemeColors {
  /** Page background. */
  background: string;
  /** Default text on `background`. */
  foreground: string;
  /** Cards, panels, popovers and other raised surfaces. May be translucent. */
  surface: string;
  /** Text on `surface`. */
  surfaceForeground: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  accent: string;
  accentForeground: string;
  /** Subtle fills: hover backgrounds, tracks, inactive tabs. */
  muted: string;
  /** Secondary text. Readable on `background`, `surface` and `muted`. */
  mutedForeground: string;
  /** Decorative separators and card outlines. */
  border: string;
  /** Form control outlines. Must reach 3:1 against `background` (WCAG 1.4.11). */
  input: string;
  /** Focus indicator. Must reach 3:1 against `background`. */
  ring: string;
  success: string;
  successForeground: string;
  warning: string;
  warningForeground: string;
  destructive: string;
  destructiveForeground: string;
  info: string;
  infoForeground: string;
}

export type ThemeColorToken = keyof ThemeColors;

/** Elevation shadows, smallest to largest. */
export interface ThemeShadows {
  xs: string;
  sm: string;
  md: string;
  lg: string;
  xl: string;
}

/** Everything that differs between light and dark mode. */
export interface ThemeModeTokens {
  colors: ThemeColors;
  shadows: ThemeShadows;
  /** Optional page background image (for example a gradient). `none` when unused. */
  backgroundImage: string;
  /** `backdrop-filter` applied to surfaces. `none` unless the theme uses glass surfaces. */
  surfaceFilter: string;
}

export interface ThemeTypography {
  /** Body font stack. */
  fontFamily: string;
  /**
   * Body font size as a CSS length, e.g. `1rem`. Every `text-*` size scales from it, so
   * `0.9375rem` makes the whole interface 15px-based without changing spacing.
   */
  fontSize: string;
  /** Body font weight, e.g. 400. */
  fontWeight: number;
  /** Body letter spacing, e.g. `0em`. */
  letterSpacing: string;
  /** Heading font stack. */
  headingFontFamily: string;
  /** Code font stack. */
  monoFontFamily: string;
  /** Heading font weight, e.g. 600. */
  headingWeight: number;
  /** Heading letter spacing, e.g. `-0.02em`. */
  headingLetterSpacing: string;
  /** Unitless body line height. */
  lineHeight: number;
}

export interface ThemeShape {
  /** The base radius as a CSS length. Smaller and larger radii are derived from it. */
  radius: string;
  /** The preset name the radius came from, or `custom`. */
  radiusName: RadiusPreset | "custom";
  /** Width of borders and dividers as a CSS length, e.g. `1px`. */
  borderWidth: string;
}

/** Sizes that respond to the theme density. */
export interface ThemeDensityTokens {
  density: Density;
  controlHeightSm: string;
  controlHeightMd: string;
  controlHeightLg: string;
  /** Inner padding of cards and panels. */
  cardPadding: string;
  /** Horizontal page padding. */
  pageGutter: string;
  /** Vertical gap between page sections. */
  sectionGap: string;
}

/** Breakpoints in CSS pixels. They mirror the Tailwind CSS defaults used by TIBEB. */
export interface ThemeBreakpoints {
  sm: number;
  md: number;
  lg: number;
  xl: number;
  "2xl": number;
}

export interface ThemeLayout {
  /** Maximum width of the page container. */
  containerWidth: string;
  /** Comfortable reading width for long-form content. */
  contentWidth: string;
  sidebarWidth: string;
  sidebarCollapsedWidth: string;
  headerHeight: string;
  breakpoints: ThemeBreakpoints;
}

/**
 * An extra named mode, such as a sepia reading mode or a pure-black kitchen display mode. It
 * builds on light or dark, which decides `dark:` utilities and native control colors.
 */
export interface ThemeCustomMode extends ThemeModeTokens {
  /** Human-readable name, e.g. "Sepia". */
  label: string;
  /** The color scheme the mode builds on. */
  base: ResolvedThemeMode;
}

/** A complete, resolved theme. Produce one with `createTheme` from `@tibeb-ui/themes`. */
export interface Theme {
  /** Stable identifier, used for `data-theme` and storage. */
  name: string;
  /** Human-readable name. */
  label: string;
  /** The preset this theme was built from. */
  preset: string;
  /** The mode an application should start in when the user has no stored preference. */
  defaultMode: ThemeMode;
  light: ThemeModeTokens;
  dark: ThemeModeTokens;
  /** Custom modes by name. Empty when the theme has none. */
  customModes: Readonly<Record<string, ThemeCustomMode>>;
  typography: ThemeTypography;
  shape: ThemeShape;
  density: ThemeDensityTokens;
  layout: ThemeLayout;
}
