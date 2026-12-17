/**
 * Small, dependency-free color utilities used to validate themes against WCAG 2.2 and to
 * derive readable foreground colors.
 *
 * Supported input formats: `#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`, `rgb()`/`rgba()`
 * (comma or space separated, with optional `/ alpha`), `white`, `black` and `transparent`.
 * Other formats (for example `oklch()`) return `null` from `parseColor`, which makes the
 * contrast helpers report "unknown" instead of guessing.
 */

export interface RgbaColor {
  /** 0–255 */
  r: number;
  /** 0–255 */
  g: number;
  /** 0–255 */
  b: number;
  /** 0–1 */
  a: number;
}

const NAMED: Record<string, RgbaColor> = {
  white: { r: 255, g: 255, b: 255, a: 1 },
  black: { r: 0, g: 0, b: 0, a: 1 },
  transparent: { r: 0, g: 0, b: 0, a: 0 },
};

function parseHex(hex: string): RgbaColor | null {
  if (!/^[\da-f]+$/i.test(hex)) return null;
  const expand = hex.length === 3 || hex.length === 4;
  if (!expand && hex.length !== 6 && hex.length !== 8) return null;
  const digits = expand ? [...hex].map((d) => d + d).join("") : hex;
  const channel = (index: number) => Number.parseInt(digits.slice(index * 2, index * 2 + 2), 16);
  return {
    r: channel(0),
    g: channel(1),
    b: channel(2),
    a: digits.length === 8 ? channel(3) / 255 : 1,
  };
}

function parseChannel(value: string, max: number): number | null {
  if (value.endsWith("%")) {
    const percent = Number.parseFloat(value);
    return Number.isFinite(percent) ? (percent / 100) * max : null;
  }
  const number = Number.parseFloat(value);
  return Number.isFinite(number) ? number : null;
}

function parseRgbFunction(input: string): RgbaColor | null {
  const match = /^rgba?\(\s*([^)]*)\)$/i.exec(input);
  if (!match?.[1]) return null;
  const parts = match[1].split(/[\s,/]+/).filter(Boolean);
  if (parts.length !== 3 && parts.length !== 4) return null;
  const [r, g, b] = parts.slice(0, 3).map((part) => parseChannel(part, 255));
  const a = parts[3] === undefined ? 1 : parseChannel(parts[3], 1);
  if (r == null || g == null || b == null || a == null) return null;
  return { r, g, b, a };
}

/** Parse a CSS color string. Returns `null` for unsupported formats. */
export function parseColor(input: string): RgbaColor | null {
  const value = input.trim().toLowerCase();
  const named = NAMED[value];
  if (named) return { ...named };
  const parsed = value.startsWith("#") ? parseHex(value.slice(1)) : parseRgbFunction(value);
  if (!parsed) return null;
  const clampChannel = (n: number) => Math.min(255, Math.max(0, n));
  return {
    r: clampChannel(parsed.r),
    g: clampChannel(parsed.g),
    b: clampChannel(parsed.b),
    a: Math.min(1, Math.max(0, parsed.a)),
  };
}

/** Format a color as `#rrggbb`, or `#rrggbbaa` when it is translucent. */
export function formatHex(color: RgbaColor): string {
  const hex = (n: number) => Math.round(n).toString(16).padStart(2, "0");
  const alpha = color.a < 1 ? hex(color.a * 255) : "";
  return `#${hex(color.r)}${hex(color.g)}${hex(color.b)}${alpha}`;
}

/** Alpha-composite `foreground` over `background` (source-over). */
export function compositeOver(foreground: RgbaColor, background: RgbaColor): RgbaColor {
  const a = foreground.a + background.a * (1 - foreground.a);
  if (a === 0) return { r: 0, g: 0, b: 0, a: 0 };
  const mix = (f: number, b: number) =>
    (f * foreground.a + b * background.a * (1 - foreground.a)) / a;
  return {
    r: mix(foreground.r, background.r),
    g: mix(foreground.g, background.g),
    b: mix(foreground.b, background.b),
    a,
  };
}

/**
 * Mix two opaque colors in gamma-encoded sRGB, matching CSS
 * `color-mix(in srgb, a <weight * 100>%, b)`.
 */
export function mixColors(a: RgbaColor, b: RgbaColor, weight: number): RgbaColor {
  const w = Math.min(1, Math.max(0, weight));
  const mix = (x: number, y: number) => x * w + y * (1 - w);
  return { r: mix(a.r, b.r), g: mix(a.g, b.g), b: mix(a.b, b.b), a: mix(a.a, b.a) };
}

/** The same color with its alpha multiplied by `alpha`, like `color-mix(in srgb, c x%, transparent)`. */
export function withAlpha(color: RgbaColor, alpha: number): RgbaColor {
  return { ...color, a: color.a * Math.min(1, Math.max(0, alpha)) };
}

function linearize(channel: number): number {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

/** WCAG 2.x relative luminance of an opaque color, from 0 (black) to 1 (white). */
export function relativeLuminance(color: RgbaColor): number {
  return 0.2126 * linearize(color.r) + 0.7152 * linearize(color.g) + 0.0722 * linearize(color.b);
}

const OPAQUE_WHITE: RgbaColor = { r: 255, g: 255, b: 255, a: 1 };

function toColor(value: string | RgbaColor): RgbaColor | null {
  return typeof value === "string" ? parseColor(value) : value;
}

/**
 * WCAG 2.x contrast ratio between a foreground and a background, from 1 to 21.
 *
 * Translucent backgrounds are composited over `backdrop` (white by default) and translucent
 * foregrounds over the resulting background, which is what the user actually sees.
 * Returns `null` when a color cannot be parsed.
 */
export function contrastRatio(
  foreground: string | RgbaColor,
  background: string | RgbaColor,
  backdrop: string | RgbaColor = OPAQUE_WHITE,
): number | null {
  const fg = toColor(foreground);
  const bg = toColor(background);
  const base = toColor(backdrop);
  if (!fg || !bg || !base) return null;
  const opaqueBase = base.a < 1 ? compositeOver(base, OPAQUE_WHITE) : base;
  const opaqueBg = compositeOver(bg, opaqueBase);
  const opaqueFg = compositeOver(fg, opaqueBg);
  const l1 = relativeLuminance(opaqueFg);
  const l2 = relativeLuminance(opaqueBg);
  const [lighter, darker] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Pick the candidate with the highest contrast against `background`.
 * Falls back to the first candidate when the background cannot be parsed.
 */
export function readableForeground(
  background: string,
  candidates: readonly [string, ...string[]],
  backdrop?: string,
): string {
  let best = candidates[0];
  let bestRatio = -1;
  for (const candidate of candidates) {
    const ratio = contrastRatio(candidate, background, backdrop);
    if (ratio !== null && ratio > bestRatio) {
      best = candidate;
      bestRatio = ratio;
    }
  }
  return best;
}

const OPAQUE_BLACK: RgbaColor = { r: 0, g: 0, b: 0, a: 1 };

/**
 * The color, mixed toward `toward` in 5% steps until it reaches `minimum` contrast against
 * `background`: the closest color to the original that is readable. Returns the color
 * unchanged when it already passes or cannot be parsed (for example a `var()` reference).
 *
 * @example
 * // A dark green brand color, lightened just enough for text on a dark page.
 * ensureContrast("#0A7D4F", "#0B1120", 4.5);
 */
export function ensureContrast(
  color: string,
  background: string,
  minimum: number,
  toward: string = "#FFFFFF",
): string {
  const base = parseColor(color);
  const target = parseColor(toward);
  const backdrop = parseColor(background);
  if (!base || !target || !backdrop) return color;
  const opaqueBackdrop = compositeOver(backdrop, OPAQUE_WHITE);
  if ((contrastRatio(base, backdrop, opaqueBackdrop) ?? 0) >= minimum) return color;
  for (let step = 1; step <= 20; step += 1) {
    const mixed = mixColors(target, base, step / 20);
    if ((contrastRatio(mixed, backdrop, opaqueBackdrop) ?? 0) >= minimum) return formatHex(mixed);
  }
  return formatHex(target);
}

/**
 * The hover shade of a filled control: the fill mixed toward black when its text is lighter than
 * the fill, or toward white when its text is darker. Moving away from the text means hovering
 * never lowers contrast, whatever the theme.
 */
export function hoverFill(fill: RgbaColor, foreground: RgbaColor, weight: number): RgbaColor {
  const target =
    relativeLuminance(foreground) > relativeLuminance(fill) ? OPAQUE_BLACK : OPAQUE_WHITE;
  return mixColors(fill, target, weight);
}
