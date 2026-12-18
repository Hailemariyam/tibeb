import type { Density, Direction, Elevation, RadiusPreset, ThemeMode } from "@tibeb-ui/core";
import { isThemePresetName, type CreateThemeOptions, type ThemePresetName } from "@tibeb-ui/themes";

/** Colors the theme builder lets you brand. */
export const brandRoles = [
  "primary",
  "secondary",
  "accent",
  "success",
  "warning",
  "destructive",
  "info",
] as const;
export type BrandRole = (typeof brandRoles)[number];

/** Font families that need no download, so the preview is honest on every machine. */
export const fontChoices = {
  preset: { label: "Preset font", family: null },
  system: { label: "System UI", family: "system-ui" },
  serif: { label: "Serif (Georgia)", family: 'Georgia, Cambria, "Noto Serif Ethiopic", serif' },
  ethiopic: { label: "Noto Sans Ethiopic", family: "Noto Sans Ethiopic" },
} as const satisfies Record<string, { label: string; family: string | null }>;
export type FontChoice = keyof typeof fontChoices;

export const fontSizes = [
  { value: "0.875rem", label: "14 px" },
  { value: "0.9375rem", label: "15 px" },
  { value: "1rem", label: "16 px" },
  { value: "1.0625rem", label: "17 px" },
] as const;
export type FontSize = (typeof fontSizes)[number]["value"];

export type HeadingWeight = "preset" | "500" | "600" | "700";

/** Everything the documentation site's theme controls and the theme builder can change. */
export interface DocsThemeSettings {
  preset: ThemePresetName;
  /** `preset` keeps the preset's own value. */
  radius: RadiusPreset | "preset";
  density: Density | "preset";
  elevation: Elevation | "preset";
  borderWidth: "1px" | "2px";
  font: FontChoice;
  fontSize: FontSize;
  headingWeight: HeadingWeight;
  /** Brand color overrides as #RRGGBB. Missing roles keep the preset color. */
  colors: Partial<Record<BrandRole, string>>;
  dir: Direction;
}

export const DEFAULT_SETTINGS: DocsThemeSettings = {
  preset: "modern-saas",
  radius: "preset",
  density: "preset",
  elevation: "preset",
  borderWidth: "1px",
  font: "preset",
  fontSize: "1rem",
  headingWeight: "preset",
  colors: {},
  dir: "ltr",
};

const pick = <T extends string>(value: unknown, allowed: readonly T[], fallback: T): T =>
  allowed.includes(value as T) ? (value as T) : fallback;

const HEX = /^#[0-9a-f]{6}$/i;

/** Read stored settings, keeping only values the site understands. */
export function parseSettings(raw: unknown): DocsThemeSettings {
  if (!raw || typeof raw !== "object") return DEFAULT_SETTINGS;
  const value = raw as Record<string, unknown>;
  const colors: Partial<Record<BrandRole, string>> = {};
  if (value.colors && typeof value.colors === "object") {
    const stored = value.colors as Record<string, unknown>;
    for (const role of brandRoles) {
      const color = stored[role];
      if (typeof color === "string" && HEX.test(color)) colors[role] = color.toUpperCase();
    }
  }
  return {
    preset: isThemePresetName(value.preset) ? value.preset : DEFAULT_SETTINGS.preset,
    radius: pick(value.radius, ["preset", "none", "small", "medium", "large", "xl"], "preset"),
    density: pick(value.density, ["preset", "compact", "comfortable", "spacious"], "preset"),
    elevation: pick(value.elevation, ["preset", "flat", "soft", "raised"], "preset"),
    borderWidth: pick(value.borderWidth, ["1px", "2px"], "1px"),
    font: pick(value.font, Object.keys(fontChoices) as FontChoice[], "preset"),
    fontSize: pick(
      value.fontSize,
      fontSizes.map((size) => size.value),
      "1rem",
    ),
    headingWeight: pick(value.headingWeight, ["preset", "500", "600", "700"], "preset"),
    colors,
    dir: pick(value.dir, ["ltr", "rtl"], "ltr"),
  };
}

/** The `createTheme` options for a set of settings. Direction is not part of the theme. */
export function toThemeOptions(settings: DocsThemeSettings, mode?: ThemeMode): CreateThemeOptions {
  const appearance: NonNullable<CreateThemeOptions["appearance"]> = {};
  if (mode) appearance.mode = mode;
  if (settings.radius !== "preset") appearance.radius = settings.radius;
  if (settings.density !== "preset") appearance.density = settings.density;
  if (settings.elevation !== "preset") appearance.elevation = settings.elevation;
  if (settings.borderWidth !== "1px") appearance.borderWidth = settings.borderWidth;

  const typography: NonNullable<CreateThemeOptions["typography"]> = {};
  const family = fontChoices[settings.font].family;
  if (family) typography.fontFamily = family;
  if (settings.fontSize !== "1rem") typography.fontSize = settings.fontSize;
  if (settings.headingWeight !== "preset")
    typography.headingWeight = Number(settings.headingWeight);

  const options: CreateThemeOptions = { preset: settings.preset };
  if (Object.keys(appearance).length > 0) options.appearance = appearance;
  if (Object.keys(settings.colors).length > 0) options.colors = { ...settings.colors };
  if (Object.keys(typography).length > 0) options.typography = typography;
  return options;
}

/** A string literal for generated code, preferring single quotes when the text has doubles. */
function literal(value: string | number): string {
  if (typeof value === "number") return String(value);
  return value.includes('"') && !value.includes("'") ? `'${value}'` : JSON.stringify(value);
}

function objectCode(value: Record<string, unknown>, indent: string): string {
  const lines = Object.entries(value).map(([key, entry]) => {
    const name = /^[a-z]\w*$/i.test(key) ? key : JSON.stringify(key);
    if (entry && typeof entry === "object") {
      return `${indent}  ${name}: ${objectCode(entry as Record<string, unknown>, `${indent}  `)},`;
    }
    return `${indent}  ${name}: ${literal(entry as string | number)},`;
  });
  return `{\n${lines.join("\n")}\n${indent}}`;
}

/** TypeScript that recreates the settings with `createTheme`. */
export function themeCode(settings: DocsThemeSettings, mode?: ThemeMode): string {
  const options = toThemeOptions(settings, mode) as Record<string, unknown>;
  return `import { createTheme } from "@tibeb-ui/themes";

export const theme = createTheme(${objectCode(options, "")});`;
}
