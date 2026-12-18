import type { ResolvedThemeMode, Theme, ThemeModeTokens } from "@tibeb-ui/core";

/** A palette name: `light`, `dark` or one of the theme's custom modes. */
export type ThemePaletteName = ResolvedThemeMode | (string & {});

/** The names of every palette a theme defines: light, dark, then its custom modes. */
export function themePaletteNames(theme: Theme): ThemePaletteName[] {
  return ["light", "dark", ...Object.keys(theme.customModes)];
}

/** Whether `name` is light, dark or one of the theme's custom modes. */
export function hasPalette(theme: Theme, name: string): name is ThemePaletteName {
  return name === "light" || name === "dark" || Object.hasOwn(theme.customModes, name);
}

/** The tokens of one palette: light, dark or a custom mode. */
export function paletteTokens(theme: Theme, name: ThemePaletteName): ThemeModeTokens {
  if (name === "light") return theme.light;
  if (name === "dark") return theme.dark;
  const custom = Object.hasOwn(theme.customModes, name) ? theme.customModes[name] : undefined;
  if (!custom) {
    throw new Error(`[tibeb] Theme "${theme.name}" has no mode named ${JSON.stringify(name)}.`);
  }
  return custom;
}

/** The color scheme a palette builds on: itself for light and dark, the base for custom modes. */
export function paletteColorScheme(theme: Theme, name: ThemePaletteName): ResolvedThemeMode {
  if (name === "light" || name === "dark") return name as ResolvedThemeMode;
  const custom = Object.hasOwn(theme.customModes, name) ? theme.customModes[name] : undefined;
  if (!custom) {
    throw new Error(`[tibeb] Theme "${theme.name}" has no mode named ${JSON.stringify(name)}.`);
  }
  return custom.base;
}
