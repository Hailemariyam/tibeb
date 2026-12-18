import type { Theme, ThemeColorToken, ThemeColors } from "@tibeb-ui/core";
import {
  compositeOver,
  contrastRatio,
  hoverFill,
  mixColors,
  parseColor,
  withAlpha,
  type RgbaColor,
} from "./color.js";
import { paletteTokens, themePaletteNames, type ThemePaletteName } from "./palettes.js";

/** WCAG 2.2 AA minimums: 4.5:1 for body text, 3:1 for user-interface components. */
export const WCAG_AA_TEXT = 4.5;
export const WCAG_AA_NON_TEXT = 3;

/** Roles that have soft and emphasis variants. */
export const toneRoles = [
  "primary",
  "secondary",
  "accent",
  "success",
  "warning",
  "destructive",
  "info",
] as const satisfies readonly ThemeColorToken[];

export type ToneRole = (typeof toneRoles)[number];

/**
 * Derived colors defined in `@tibeb-ui/themes/tailwind.css`. Keep these constants in sync with it:
 * `--color-<tone>-soft: color-mix(in srgb, var(--tb-<tone>) 12%, transparent)`,
 * `--color-<tone>-soft-hover: color-mix(in srgb, var(--tb-<tone>) 20%, transparent)` and
 * `--color-<tone>-emphasis: color-mix(in srgb, var(--tb-<tone>) 70%, var(--tb-foreground))`.
 */
export const SOFT_FILL_ALPHA = 0.12;
export const SOFT_HOVER_ALPHA = 0.2;
export const EMPHASIS_MIX_WEIGHT = 0.7;
/**
 * Weight of the fill in `--tb-<tone>-hover`, which the theme writes as a computed color (see
 * `hoverFill`): 88% fill, 12% black or white, whichever moves away from the text.
 */
export const HOVER_MIX_WEIGHT = 0.88;

export type DerivedColorToken =
  `${ToneRole}Soft` | `${ToneRole}SoftHover` | `${ToneRole}Emphasis` | `${ToneRole}Hover`;
export type ContrastColorRef = ThemeColorToken | DerivedColorToken;

export interface ContrastRequirement {
  foreground: ContrastColorRef;
  background: ContrastColorRef;
  minimum: number;
  /** What sits underneath `background`. Defaults to the page background. */
  canvas?: "background" | "surface";
  /** Why this pair matters, for reports and documentation. */
  usage: string;
}

const tonePairs: ContrastRequirement[] = toneRoles.flatMap((tone): ContrastRequirement[] => [
  {
    foreground: `${tone}Foreground`,
    background: `${tone}Hover`,
    minimum: WCAG_AA_TEXT,
    usage: `Hovered ${tone} buttons`,
  },
  {
    foreground: `${tone}Emphasis`,
    background: `${tone}SoftHover`,
    minimum: WCAG_AA_TEXT,
    usage: `Hovered soft ${tone} buttons`,
  },
  {
    foreground: `${tone}Emphasis`,
    background: `${tone}Soft`,
    minimum: WCAG_AA_TEXT,
    usage: `Soft ${tone} badges and buttons`,
  },
  {
    foreground: `${tone}Emphasis`,
    background: `${tone}Soft`,
    canvas: "surface",
    minimum: WCAG_AA_TEXT,
    usage: `Soft ${tone} badges on cards`,
  },
]);

/** Every token pairing TIBEB components rely on. */
export const contrastRequirements: readonly ContrastRequirement[] = [
  { foreground: "foreground", background: "background", minimum: WCAG_AA_TEXT, usage: "Body text" },
  {
    foreground: "surfaceForeground",
    background: "surface",
    minimum: WCAG_AA_TEXT,
    usage: "Text on cards and panels",
  },
  {
    foreground: "foreground",
    background: "muted",
    minimum: WCAG_AA_TEXT,
    usage: "Text on muted fills",
  },
  {
    foreground: "mutedForeground",
    background: "background",
    minimum: WCAG_AA_TEXT,
    usage: "Secondary text",
  },
  {
    foreground: "mutedForeground",
    background: "surface",
    minimum: WCAG_AA_TEXT,
    usage: "Descriptions on cards",
  },
  {
    foreground: "mutedForeground",
    background: "muted",
    minimum: WCAG_AA_TEXT,
    usage: "Secondary text on muted fills",
  },
  {
    foreground: "primaryForeground",
    background: "primary",
    minimum: WCAG_AA_TEXT,
    usage: "Primary buttons",
  },
  {
    foreground: "secondaryForeground",
    background: "secondary",
    minimum: WCAG_AA_TEXT,
    usage: "Secondary buttons",
  },
  {
    foreground: "accentForeground",
    background: "accent",
    minimum: WCAG_AA_TEXT,
    usage: "Accent buttons",
  },
  {
    foreground: "successForeground",
    background: "success",
    minimum: WCAG_AA_TEXT,
    usage: "Success badges",
  },
  {
    foreground: "warningForeground",
    background: "warning",
    minimum: WCAG_AA_TEXT,
    usage: "Warning badges",
  },
  {
    foreground: "destructiveForeground",
    background: "destructive",
    minimum: WCAG_AA_TEXT,
    usage: "Destructive buttons",
  },
  { foreground: "infoForeground", background: "info", minimum: WCAG_AA_TEXT, usage: "Info badges" },
  { foreground: "primary", background: "background", minimum: WCAG_AA_TEXT, usage: "Links" },
  {
    foreground: "destructive",
    background: "background",
    minimum: WCAG_AA_TEXT,
    usage: "Error messages",
  },
  {
    foreground: "input",
    background: "background",
    minimum: WCAG_AA_NON_TEXT,
    usage: "Form control outlines",
  },
  {
    foreground: "input",
    background: "surface",
    minimum: WCAG_AA_NON_TEXT,
    usage: "Form controls on cards",
  },
  {
    foreground: "ring",
    background: "background",
    minimum: WCAG_AA_NON_TEXT,
    usage: "Focus indicator",
  },
  ...tonePairs,
];

/**
 * The hover fill of a tone, as written to `--tb-<tone>-hover`. Null when the fill or its text
 * color cannot be parsed (for example a `var()` reference); the CSS then falls back to the fill.
 */
export function toneHoverColor(tone: ToneRole, colors: ThemeColors): RgbaColor | null {
  const fill = parseColor(colors[tone]);
  const text = parseColor(colors[`${tone}Foreground`]);
  return fill && text ? hoverFill(fill, text, HOVER_MIX_WEIGHT) : null;
}

/** Resolve a token or derived color to RGBA for a palette. */
export function resolveContrastColor(ref: ContrastColorRef, colors: ThemeColors): RgbaColor | null {
  if (Object.hasOwn(colors, ref)) return parseColor(colors[ref as ThemeColorToken]);
  const match = /^(\w+?)(SoftHover|Soft|Emphasis|Hover)$/.exec(ref);
  const tone = match?.[1] as ToneRole | undefined;
  if (!match || !tone || !toneRoles.includes(tone)) return null;
  const base = parseColor(colors[tone]);
  if (!base) return null;
  switch (match[2]) {
    case "Soft":
      return withAlpha(base, SOFT_FILL_ALPHA);
    case "SoftHover":
      return withAlpha(base, SOFT_HOVER_ALPHA);
    case "Hover":
      return toneHoverColor(tone, colors);
    default: {
      const foreground = parseColor(colors.foreground);
      return foreground ? mixColors(base, foreground, EMPHASIS_MIX_WEIGHT) : null;
    }
  }
}

export interface ContrastResult extends ContrastRequirement {
  /** The palette measured: `light`, `dark` or a custom mode name. */
  mode: ThemePaletteName;
  /** The measured ratio, or `null` when a color format cannot be analyzed. */
  ratio: number | null;
  passes: boolean | null;
}

const WHITE: RgbaColor = { r: 255, g: 255, b: 255, a: 1 };

/**
 * Measure every required pairing in light, dark and every custom mode. Translucent colors are composited over what
 * sits beneath them (the page background, or a surface on the page) before measuring.
 *
 * @example
 * const failures = checkThemeContrast(theme).filter((r) => r.passes === false);
 */
export function checkThemeContrast(theme: Theme): ContrastResult[] {
  return themePaletteNames(theme).flatMap((mode) => {
    const colors = paletteTokens(theme, mode).colors;
    const page = parseColor(colors.background);
    const surface = parseColor(colors.surface);
    return contrastRequirements.map((requirement): ContrastResult => {
      const foreground = resolveContrastColor(requirement.foreground, colors);
      const background = resolveContrastColor(requirement.background, colors);
      let ratio: number | null = null;
      if (foreground && background && page && surface) {
        const opaquePage = compositeOver(page, WHITE);
        const canvas =
          requirement.canvas === "surface" ? compositeOver(surface, opaquePage) : opaquePage;
        ratio = contrastRatio(foreground, background, canvas);
      }
      return {
        ...requirement,
        mode,
        ratio,
        passes: ratio === null ? null : ratio >= requirement.minimum,
      };
    });
  });
}
