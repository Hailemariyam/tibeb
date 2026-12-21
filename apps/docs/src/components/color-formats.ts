import { formatHex, parseColor } from "@tibeb-ui/themes";

/** The ways a color token can be copied from the colors page. */
export type ColorFormat = "variable" | "tailwind" | "hex" | "oklch";

/** Formats that are the same in light and dark mode, so one swatch button covers both. */
export function isModeIndependent(format: ColorFormat): boolean {
  return format === "variable" || format === "tailwind";
}

/** `primaryForeground` → `primary-foreground`. */
export function kebabCase(value: string): string {
  return value.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`);
}

/**
 * The utility a token is usually used through: text colors for foregrounds, borders for lines,
 * outlines for the focus ring, backgrounds for everything else.
 */
export function tailwindClass(name: string): string {
  if (name === "foreground" || name.endsWith("-foreground")) return `text-${name}`;
  if (name === "border" || name === "input") return `border-${name}`;
  if (name === "ring") return "outline-ring";
  return `bg-${name}`;
}

function round(value: number, digits: number): string {
  // Number() drops trailing zeros: 0.500 → "0.5", 1.000 → "1".
  return String(Number(value.toFixed(digits)));
}

function toLinear(channel: number): number {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

/**
 * A CSS color as `oklch(L C H)`, or `oklch(L C H / A)` when translucent, using Björn Ottosson's
 * OKLab matrices. Lightness is 0–1 like shadcn and Tailwind's palette files. Returns null for
 * colors `parseColor` cannot read; an `oklch()` value is returned as written.
 */
export function toOklch(color: string): string | null {
  const value = color.trim();
  if (/^oklch\(/i.test(value)) return value;
  const rgba = parseColor(value);
  if (!rgba) return null;
  const r = toLinear(rgba.r);
  const g = toLinear(rgba.g);
  const b = toLinear(rgba.b);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const lightness = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bAxis = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const chroma = Math.hypot(a, bAxis);
  // Greys have no meaningful hue; write 0 rather than noise from rounding.
  const achromatic = chroma < 0.0005;
  const hue = achromatic ? 0 : ((Math.atan2(bAxis, a) * 180) / Math.PI + 360) % 360;
  const alpha = rgba.a < 1 ? ` / ${round(rgba.a, 3)}` : "";
  return `oklch(${round(lightness, 3)} ${achromatic ? 0 : round(chroma, 3)} ${round(hue, 2)}${alpha})`;
}

/** A CSS color as lowercase hex, or as written when it cannot be parsed. */
export function toHex(color: string): string {
  const rgba = parseColor(color);
  return rgba ? formatHex(rgba) : color.trim();
}

/** What a swatch copies: `var(--tb-primary)`, `bg-primary`, `#171717` or `oklch(0.205 0 0)`. */
export function formatColor(name: string, value: string, format: ColorFormat): string {
  switch (format) {
    case "variable":
      return `var(--tb-${name})`;
    case "tailwind":
      return tailwindClass(name);
    case "hex":
      return toHex(value);
    case "oklch":
      return toOklch(value) ?? value.trim();
  }
}

/**
 * The chart colors from `@tibeb-ui/charts/styles.css`: the `--tb-chart-N` values in its light
 * (`:root`) and dark (`.dark`) blocks, in slot order.
 */
export function parseChartPalette(css: string): { light: string; dark: string }[] {
  const block = (selector: string) => {
    const start = css.indexOf(selector);
    if (start === -1) return new Map<number, string>();
    const body = css.slice(css.indexOf("{", start) + 1, css.indexOf("}", start));
    return new Map(
      [...body.matchAll(/--tb-chart-(\d+)\s*:\s*([^;]+);/g)].map(
        (match) => [Number(match[1]), (match[2] ?? "").trim()] as const,
      ),
    );
  };
  const light = block(":where(:root)");
  const dark = block(":where(.dark)");
  return [...light.keys()]
    .sort((x, y) => x - y)
    .map((slot) => ({
      light: light.get(slot) ?? "",
      dark: dark.get(slot) ?? light.get(slot) ?? "",
    }));
}
