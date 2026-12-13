import type { ResolvedThemeMode, Theme, ThemeColorToken, ThemeColors } from "@tibeb/core";
import {
  compositeOver,
  contrastRatio,
  mixColors,
  parseColor,
  withAlpha,
  type RgbaColor,
} from "./color.js";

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
 * Derived colors defined in `@tibeb/themes/tailwind.css`. Keep these constants in sync with it:
 * `--color-<tone>-soft: color-mix(in srgb, var(--tb-<tone>) 12%, transparent)` and
 * `--color-<tone>-emphasis: color-mix(in srgb, var(--tb-<tone>) 70%, var(--tb-foreground))`.
 */
export const SOFT_FILL_ALPHA = 0.12;
export const EMPHASIS_MIX_WEIGHT = 0.7;

export type DerivedColorToken = `${ToneRole}Soft` | `${ToneRole}Emphasis`;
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

/** Resolve a token or derived color to RGBA for a palette. */
export function resolveContrastColor(ref: ContrastColorRef, colors: ThemeColors): RgbaColor | null {
  if (Object.hasOwn(colors, ref)) return parseColor(colors[ref as ThemeColorToken]);
  const match = /^(\w+?)(Soft|Emphasis)$/.exec(ref);
  const tone = match?.[1] as ToneRole | undefined;
  if (!match || !tone || !toneRoles.includes(tone)) return null;
  const base = parseColor(colors[tone]);
  if (!base) return null;
  if (match[2] === "Soft") return withAlpha(base, SOFT_FILL_ALPHA);
  const foreground = parseColor(colors.foreground);
  return foreground ? mixColors(base, foreground, EMPHASIS_MIX_WEIGHT) : null;
}

export interface ContrastResult extends ContrastRequirement {
  mode: ResolvedThemeMode;
  /** The measured ratio, or `null` when a color format cannot be analyzed. */
  ratio: number | null;
  passes: boolean | null;
}

const WHITE: RgbaColor = { r: 255, g: 255, b: 255, a: 1 };

/**
 * Measure every required pairing in both modes. Translucent colors are composited over what
 * sits beneath them (the page background, or a surface on the page) before measuring.
 *
 * @example
 * const failures = checkThemeContrast(theme).filter((r) => r.passes === false);
 */
export function checkThemeContrast(theme: Theme): ContrastResult[] {
  const modes: ResolvedThemeMode[] = ["light", "dark"];
  return modes.flatMap((mode) => {
    const colors = theme[mode].colors;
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
