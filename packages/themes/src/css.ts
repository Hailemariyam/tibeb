import type { ResolvedThemeMode, Theme, ThemeColorToken, ThemeShadows } from "@tibeb-ui/core";
import { formatHex } from "./color.js";
import { toneHoverColor, toneRoles } from "./contrast.js";
import { paletteTokens, type ThemePaletteName } from "./palettes.js";

/** Prefix of every CSS custom property TIBEB defines. */
export const CSS_VAR_PREFIX = "--tb-";

export const colorTokens = [
  "background",
  "foreground",
  "surface",
  "surfaceForeground",
  "primary",
  "primaryForeground",
  "secondary",
  "secondaryForeground",
  "accent",
  "accentForeground",
  "muted",
  "mutedForeground",
  "border",
  "input",
  "ring",
  "success",
  "successForeground",
  "warning",
  "warningForeground",
  "destructive",
  "destructiveForeground",
  "info",
  "infoForeground",
] as const satisfies readonly ThemeColorToken[];

const shadowKeys = [
  "xs",
  "sm",
  "md",
  "lg",
  "xl",
] as const satisfies readonly (keyof ThemeShadows)[];

function kebab(value: string): string {
  return value.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`);
}

/** The CSS variable for a color token: `cssVar("primaryForeground")` → `--tb-primary-foreground`. */
export function colorVar(token: ThemeColorToken): string {
  return `${CSS_VAR_PREFIX}${kebab(token)}`;
}

/**
 * Reject values that could break out of a declaration. Theme values end up inside a
 * `<style>` element, so this is the guard against CSS injection from untrusted config.
 */
function assertSafeValue(name: string, value: string): string {
  if (/[;{}<>\\]|\/\*|\*\//.test(value)) {
    throw new Error(`[tibeb] Unsafe value for ${name}: ${JSON.stringify(value)}`);
  }
  return value;
}

export type CssVariables = Record<`--tb-${string}`, string>;

/** Variables that are the same in light and dark mode. */
export function sharedCssVariables(theme: Theme): CssVariables {
  const { typography, shape, density, layout } = theme;
  const vars: CssVariables = {
    "--tb-font-sans": typography.fontFamily,
    "--tb-font-heading": typography.headingFontFamily,
    "--tb-font-mono": typography.monoFontFamily,
    "--tb-font-size": typography.fontSize,
    "--tb-font-weight": String(typography.fontWeight),
    "--tb-letter-spacing": typography.letterSpacing,
    "--tb-heading-weight": String(typography.headingWeight),
    "--tb-heading-tracking": typography.headingLetterSpacing,
    "--tb-line-height": String(typography.lineHeight),
    "--tb-radius": shape.radius,
    "--tb-border-width": shape.borderWidth,
    "--tb-control-sm": density.controlHeightSm,
    "--tb-control-md": density.controlHeightMd,
    "--tb-control-lg": density.controlHeightLg,
    "--tb-card-padding": density.cardPadding,
    "--tb-page-gutter": density.pageGutter,
    "--tb-section-gap": density.sectionGap,
    "--tb-container-width": layout.containerWidth,
    "--tb-content-width": layout.contentWidth,
    "--tb-sidebar-width": layout.sidebarWidth,
    "--tb-sidebar-collapsed-width": layout.sidebarCollapsedWidth,
    "--tb-header-height": layout.headerHeight,
  };
  for (const [name, value] of Object.entries(vars)) assertSafeValue(name, value);
  return vars;
}

/** Variables that change with the color mode. Accepts light, dark or a custom mode name. */
export function modeCssVariables(theme: Theme, mode: ThemePaletteName): CssVariables {
  const tokens = paletteTokens(theme, mode);
  const vars: CssVariables = {};
  for (const token of colorTokens) {
    vars[colorVar(token) as `--tb-${string}`] = tokens.colors[token];
  }
  // Hover shades depend on which text color each fill uses, so they are computed here rather
  // than in CSS. Fills that cannot be parsed fall back to the fill itself (see tailwind.css).
  for (const tone of toneRoles) {
    const hover = toneHoverColor(tone, tokens.colors);
    if (hover) vars[`${colorVar(tone)}-hover` as `--tb-${string}`] = formatHex(hover);
  }
  for (const key of shadowKeys) {
    vars[`--tb-shadow-${key}`] = tokens.shadows[key];
  }
  vars["--tb-background-image"] = tokens.backgroundImage;
  vars["--tb-surface-filter"] = tokens.surfaceFilter;
  for (const [name, value] of Object.entries(vars)) assertSafeValue(name, value);
  return vars;
}

/** Every variable for one mode. Use for inline styles, e.g. a themed preview region. */
export function themeToCssVariables(theme: Theme, mode: ThemePaletteName): CssVariables {
  return { ...sharedCssVariables(theme), ...modeCssVariables(theme, mode) };
}

export interface ThemeToCssOptions {
  /**
   * The element the theme applies to. Defaults to `:root`. Use an attribute selector such as
   * `[data-theme="brand"]` to scope a theme to part of a page.
   */
  selector?: string;
}

function block(selector: string, vars: CssVariables, colorScheme?: ResolvedThemeMode): string {
  const lines = Object.entries(vars).map(([name, value]) => `  ${name}: ${value};`);
  if (colorScheme) lines.push(`  color-scheme: ${colorScheme};`);
  return `${selector} {\n${lines.join("\n")}\n}`;
}

/**
 * Serialize a theme to CSS. Light values apply to the selector (and any `.light` descendant);
 * dark values apply when the selector or a descendant has the `dark` class. A custom mode
 * applies through `data-mode="<name>"`, which ThemeProvider sets on `<html>` with the base
 * mode's class.
 */
export function themeToCss(theme: Theme, options: ThemeToCssOptions = {}): string {
  const selector = assertSafeValue("selector", options.selector ?? ":root");
  const custom = Object.entries(theme.customModes).map(([name, mode]) => {
    // Names are validated by createTheme; check again for hand-built themes.
    if (!/^[a-z][a-z0-9-]*$/.test(name)) throw new Error(`[tibeb] Unsafe mode name "${name}"`);
    const target = `[data-mode="${name}"]`;
    return block(
      `${selector}${target}, ${selector} ${target}`,
      modeCssVariables(theme, name),
      mode.base,
    );
  });
  return [
    block(selector, sharedCssVariables(theme)),
    block(`${selector}, ${selector} .light`, modeCssVariables(theme, "light"), "light"),
    block(`${selector}.dark, ${selector} .dark`, modeCssVariables(theme, "dark"), "dark"),
    ...custom,
  ].join("\n\n");
}
