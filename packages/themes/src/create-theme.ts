import type {
  Density,
  Elevation,
  Radius,
  RadiusPreset,
  ResolvedThemeMode,
  Theme,
  ThemeColors,
  ThemeLayout,
  ThemeMode,
  ThemeModeTokens,
  ThemeTypography,
} from "@tibeb/core";
import { readableForeground } from "./color.js";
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
  };
  /**
   * Light-mode color overrides. Brand roles (primary, secondary, accent, success, warning,
   * destructive, info) also apply in dark mode unless `darkColors` overrides them.
   * Missing foregrounds are derived automatically for readable contrast.
   */
  colors?: Partial<ThemeColors>;
  /** Dark-mode color overrides. */
  darkColors?: Partial<ThemeColors>;
  typography?: Partial<ThemeTypography>;
  layout?: Partial<Omit<ThemeLayout, "breakpoints">>;
  /** Page background images per mode. Use `"none"` to remove a preset's gradient. */
  backgroundImage?: Partial<Record<ResolvedThemeMode, string>>;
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

function pickBrandRoles(colors: Partial<ThemeColors>): Partial<ThemeColors> {
  const picked: Partial<ThemeColors> = {};
  for (const role of BRAND_ROLES) {
    const value = colors[role];
    if (value) picked[role] = value;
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
        : { ...pickBrandRoles(colorOverrides), ...options.darkColors };
    return {
      colors: resolveColors(preset[mode].colors, overrides, mode),
      shadows: createShadows(elevation, mode),
      backgroundImage: options.backgroundImage?.[mode] ?? preset[mode].backgroundImage ?? "none",
      surfaceFilter,
    };
  };

  return {
    name: options.name ?? presetName,
    label: options.label ?? preset.label,
    preset: presetName,
    defaultMode: appearance.mode ?? "system",
    light: modeTokens("light"),
    dark: modeTokens("dark"),
    typography: resolveTypography(preset.typography, options.typography),
    shape: resolveRadius(appearance.radius ?? preset.radius),
    density: { density, ...densityScale[density] },
    layout: { ...defaultLayout, ...options.layout, breakpoints: { ...defaultLayout.breakpoints } },
  };
}
