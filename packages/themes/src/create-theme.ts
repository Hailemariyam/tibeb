import type {
  Density,
  Elevation,
  ThemeCustomMode,
  Radius,
  RadiusPreset,
  ResolvedThemeMode,
  Theme,
  ThemeColors,
  ThemeLayout,
  ThemeMode,
  ThemeModeTokens,
  ThemeTypography,
} from "@tibeb-ui/core";
import { ensureContrast, readableForeground } from "./color.js";
import { MONO_FALLBACK, SANS_FALLBACK, fontStack } from "./fonts.js";
import { isThemePresetName, themePresets, type ThemePresetName } from "./presets.js";
import { createShadows, defaultLayout, densityScale, radiusScale } from "./scales.js";

export interface CreateThemeOptions {
  /** Identifier used for `data-theme`. Defaults to the preset name. */
  name?: string;
  /** Display name. Defaults to the preset label. */
  label?: string;
  /** The preset to start from. Defaults to `modern-saas`. */
  preset?: ThemePresetName;
  appearance?: {
    /** The starting mode when the user has no stored preference. Defaults to `system`. */
    mode?: ThemeMode;
    /** A named radius or a CSS length such as `"10px"`. */
    radius?: Radius;
    density?: Density;
    elevation?: Elevation;
    /** Width of borders and dividers as a CSS length. Defaults to `"1px"`. */
    borderWidth?: string;
  };
  /**
   * Light-mode color overrides. Brand roles (primary, secondary, accent, success, warning,
   * destructive, info) also apply in dark mode unless `darkColors` overrides them; there they
   * are lightened just enough to read on the dark background (4.5:1), so one brand color works
   * in both modes. Missing foregrounds are derived automatically for readable contrast.
   */
  colors?: Partial<ThemeColors>;
  /** Dark-mode color overrides. */
  darkColors?: Partial<ThemeColors>;
  typography?: Partial<ThemeTypography>;
  layout?: Partial<Omit<ThemeLayout, "breakpoints">>;
  /** Page background images per mode. Use `"none"` to remove a preset's gradient. */
  backgroundImage?: Partial<Record<ResolvedThemeMode, string>>;
  /**
   * Extra named modes, such as a sepia reading mode. Each starts from the finished colors of
   * its `base` mode, so it only lists what differs. Names use lowercase letters, digits and
   * dashes.
   *
   * @example
   * customModes: {
   *   sepia: { label: "Sepia", base: "light", colors: { background: "#F4ECD8" } },
   * }
   */
  customModes?: Record<string, CustomModeOptions>;
}

export interface CustomModeOptions {
  /** Human-readable name. Defaults to the mode name with a capital first letter. */
  label?: string;
  /** The color scheme the mode builds on. */
  base: ResolvedThemeMode;
  /** Color overrides on top of the base mode. Missing foregrounds are derived. */
  colors?: Partial<ThemeColors>;
  /** Page background image. Defaults to `"none"`. */
  backgroundImage?: string;
}

/** Roles whose override carries from `colors` into dark mode. */
const BRAND_ROLES = [
  "primary",
  "secondary",
  "accent",
  "success",
  "warning",
  "destructive",
  "info",
] as const satisfies readonly (keyof ThemeColors)[];

/** Fill roles and the foreground role that sits on them. */
const FOREGROUND_PAIRS = [
  ["primary", "primaryForeground"],
  ["secondary", "secondaryForeground"],
  ["accent", "accentForeground"],
  ["success", "successForeground"],
  ["warning", "warningForeground"],
  ["destructive", "destructiveForeground"],
  ["info", "infoForeground"],
] as const satisfies readonly (readonly [keyof ThemeColors, keyof ThemeColors])[];

const CSS_LENGTH = /^(0|\d*\.?\d+(px|rem|em))$/;
const SIGNED_CSS_LENGTH = /^-?(0|\d*\.?\d+(px|rem|em))$/;
const MODE_NAME = /^[a-z][a-z0-9-]{0,31}$/;
const RESERVED_MODES = new Set(["light", "dark", "system"]);

function assertLength(name: string, value: string, pattern: RegExp = CSS_LENGTH): string {
  if (!pattern.test(value)) {
    throw new Error(
      `[tibeb] Invalid ${name} ${JSON.stringify(value)}. Use a length such as "1rem" or "1px".`,
    );
  }
  return value;
}

function isBuiltInMode(mode: string): boolean {
  return mode === "light" || mode === "dark" || mode === "system";
}

function resolveRadius(radius: Radius): { radius: string; radiusName: RadiusPreset | "custom" } {
  if (Object.hasOwn(radiusScale, radius)) {
    const name = radius as RadiusPreset;
    return { radius: radiusScale[name], radiusName: name };
  }
  if (!CSS_LENGTH.test(radius)) {
    throw new Error(
      `[tibeb] Invalid radius "${radius}". Use none, small, medium, large, xl or a length such as "6px".`,
    );
  }
  return { radius, radiusName: "custom" };
}

function resolveColors(
  base: ThemeColors,
  overrides: Partial<ThemeColors>,
  mode: ResolvedThemeMode,
): ThemeColors {
  const colors: ThemeColors = { ...base, ...overrides };

  if (overrides.foreground && !overrides.surfaceForeground) {
    colors.surfaceForeground = overrides.foreground;
  }
  if (overrides.primary && !overrides.ring) {
    colors.ring = overrides.primary;
  }

  // Derive a readable foreground for every fill that was overridden without one.
  const lightText = mode === "light" ? "#FFFFFF" : colors.foreground;
  const darkText = mode === "light" ? colors.foreground : colors.background;
  for (const [fill, text] of FOREGROUND_PAIRS) {
    if (overrides[fill] && !overrides[text]) {
      colors[text] = readableForeground(colors[fill], [lightText, darkText], colors.background);
    }
  }
  return colors;
}

/** Brand colors carried into dark mode, lightened where needed to read on `background`. */
function carryBrandRoles(colors: Partial<ThemeColors>, background: string): Partial<ThemeColors> {
  const picked: Partial<ThemeColors> = {};
  for (const role of BRAND_ROLES) {
    const value = colors[role];
    // Primary and destructive are used as text (links, errors); the others carry soft badges
    // and alerts whose emphasis text derives from them. 4.5:1 keeps all of those readable.
    if (value) picked[role] = ensureContrast(value, background, 4.5);
  }
  return picked;
}

function resolveTypography(
  base: ThemeTypography,
  overrides: Partial<ThemeTypography> = {},
): ThemeTypography {
  const typography = { ...base, ...overrides };
  if (overrides.fontFamily) {
    typography.fontFamily = fontStack(overrides.fontFamily, SANS_FALLBACK);
    if (!overrides.headingFontFamily) typography.headingFontFamily = typography.fontFamily;
  }
  if (overrides.headingFontFamily) {
    typography.headingFontFamily = fontStack(overrides.headingFontFamily, SANS_FALLBACK);
  }
  if (overrides.monoFontFamily) {
    typography.monoFontFamily = fontStack(overrides.monoFontFamily, MONO_FALLBACK);
  }
  assertLength("font size", typography.fontSize);
  assertLength("letter spacing", typography.letterSpacing, SIGNED_CSS_LENGTH);
  assertLength("heading letter spacing", typography.headingLetterSpacing, SIGNED_CSS_LENGTH);
  for (const [name, weight] of [
    ["font weight", typography.fontWeight],
    ["heading weight", typography.headingWeight],
  ] as const) {
    if (!Number.isInteger(weight) || weight < 1 || weight > 1000) {
      throw new Error(`[tibeb] Invalid ${name} ${weight}. Use a number from 1 to 1000.`);
    }
  }
  return typography;
}

/**
 * Build a complete theme from a preset plus optional overrides.
 *
 * @example
 * const theme = createTheme({
 *   preset: "modern-saas",
 *   appearance: { mode: "light", radius: "medium", density: "comfortable" },
 *   colors: { primary: "#2563EB" },
 *   typography: { fontFamily: "Inter" },
 * });
 */
export function createTheme(options: CreateThemeOptions = {}): Theme {
  const presetName = options.preset ?? "modern-saas";
  if (!isThemePresetName(presetName)) {
    throw new Error(`[tibeb] Unknown theme preset "${String(presetName)}".`);
  }
  const preset = themePresets[presetName];
  const appearance = options.appearance ?? {};
  const elevation = appearance.elevation ?? preset.elevation;
  const density = appearance.density ?? preset.density;
  const colorOverrides = options.colors ?? {};
  const surfaceFilter = preset.surfaceFilter ?? "none";

  const modeTokens = (mode: ResolvedThemeMode): ThemeModeTokens => {
    const overrides =
      mode === "light"
        ? colorOverrides
        : {
            ...carryBrandRoles(
              colorOverrides,
              options.darkColors?.background ?? preset.dark.colors.background,
            ),
            ...options.darkColors,
          };
    return {
      colors: resolveColors(preset[mode].colors, overrides, mode),
      shadows: createShadows(elevation, mode),
      backgroundImage: options.backgroundImage?.[mode] ?? preset[mode].backgroundImage ?? "none",
      surfaceFilter,
    };
  };

  const light = modeTokens("light");
  const dark = modeTokens("dark");
  const customModes: Record<string, ThemeCustomMode> = {};
  for (const [name, mode] of Object.entries(options.customModes ?? {})) {
    if (!MODE_NAME.test(name) || RESERVED_MODES.has(name)) {
      throw new Error(
        `[tibeb] Invalid custom mode name ${JSON.stringify(name)}. Use lowercase letters, digits and dashes, other than light, dark and system.`,
      );
    }
    if (mode.base !== "light" && mode.base !== "dark") {
      throw new Error(`[tibeb] Custom mode "${name}" needs a base of "light" or "dark".`);
    }
    const base = mode.base === "light" ? light : dark;
    customModes[name] = {
      label: mode.label ?? name.charAt(0).toUpperCase() + name.slice(1).replace(/-/g, " "),
      base: mode.base,
      colors: resolveColors(base.colors, mode.colors ?? {}, mode.base),
      shadows: base.shadows,
      backgroundImage: mode.backgroundImage ?? "none",
      surfaceFilter,
    };
  }

  const defaultMode = appearance.mode ?? "system";
  if (!isBuiltInMode(defaultMode) && !Object.hasOwn(customModes, defaultMode)) {
    throw new Error(`[tibeb] Unknown default mode ${JSON.stringify(defaultMode)}.`);
  }

  return {
    name: options.name ?? presetName,
    label: options.label ?? preset.label,
    preset: presetName,
    defaultMode,
    light,
    dark,
    customModes,
    typography: resolveTypography(preset.typography, options.typography),
    shape: {
      ...resolveRadius(appearance.radius ?? preset.radius),
      borderWidth: assertLength("border width", appearance.borderWidth ?? "1px"),
    },
    density: { density, ...densityScale[density] },
    layout: { ...defaultLayout, ...options.layout, breakpoints: { ...defaultLayout.breakpoints } },
  };
}
