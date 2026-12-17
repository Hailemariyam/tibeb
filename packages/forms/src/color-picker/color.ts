/** A color as hue (0–360), saturation and brightness (0–100) and alpha (0–1). */
export interface HsvColor {
  h: number;
  s: number;
  v: number;
  a: number;
}

interface Rgb {
  r: number;
  g: number;
  b: number;
  a: number;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/**
 * Reads "#1d5fd1", "1d5fd1", "#15d", or with alpha "#1d5fd180" and "#15d8". Returns the color
 * as lowercase "#rrggbb" or "#rrggbbaa", or null when it is not a hex color.
 */
export function normalizeHex(input: string): string | null {
  const text = input.trim().replace(/^#/, "").toLowerCase();
  if (!/^(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.test(text)) return null;
  const full = text.length <= 4 ? [...text].map((char) => char + char).join("") : text;
  // Fully opaque colors drop the alpha pair: "#1d5fd1ff" is "#1d5fd1".
  return `#${full.length === 8 && full.endsWith("ff") ? full.slice(0, 6) : full}`;
}

function hexToRgb(hex: string): Rgb | null {
  const normal = normalizeHex(hex);
  if (!normal) return null;
  const pair = (index: number) => Number.parseInt(normal.slice(index, index + 2), 16);
  return {
    r: pair(1),
    g: pair(3),
    b: pair(5),
    a: normal.length === 9 ? pair(7) / 255 : 1,
  };
}

function toHexPair(value: number): string {
  return Math.round(clamp(value, 0, 255))
    .toString(16)
    .padStart(2, "0");
}

/** The HSV form of a hex color, or null when it is not one. */
export function hexToHsv(hex: string): HsvColor | null {
  const rgb = hexToRgb(hex);
  if (!rgb) return null;
  const r = rgb.r / 255;
  const g = rgb.g / 255;
  const b = rgb.b / 255;
  const max = Math.max(r, g, b);
  const delta = max - Math.min(r, g, b);
  let h = 0;
  if (delta !== 0) {
    if (max === r) h = ((g - b) / delta) % 6;
    else if (max === g) h = (b - r) / delta + 2;
    else h = (r - g) / delta + 4;
  }
  h = (h * 60 + 360) % 360;
  return { h, s: max === 0 ? 0 : (delta / max) * 100, v: max * 100, a: rgb.a };
}

/** "#rrggbb", or "#rrggbbaa" when the color is not fully opaque. */
export function hsvToHex({ h, s, v, a }: HsvColor): string {
  const sat = clamp(s, 0, 100) / 100;
  const val = clamp(v, 0, 100) / 100;
  const chroma = val * sat;
  const sector = (((h % 360) + 360) % 360) / 60;
  const x = chroma * (1 - Math.abs((sector % 2) - 1));
  const [r, g, b] =
    sector < 1
      ? [chroma, x, 0]
      : sector < 2
        ? [x, chroma, 0]
        : sector < 3
          ? [0, chroma, x]
          : sector < 4
            ? [0, x, chroma]
            : sector < 5
              ? [x, 0, chroma]
              : [chroma, 0, x];
  const m = val - chroma;
  const hex = `#${toHexPair((r + m) * 255)}${toHexPair((g + m) * 255)}${toHexPair((b + m) * 255)}`;
  const alpha = clamp(a, 0, 1);
  return alpha >= 1 ? hex : `${hex}${toHexPair(alpha * 255)}`;
}

const hueNames: Array<[number, string]> = [
  [15, "red"],
  [45, "orange"],
  [70, "yellow"],
  [165, "green"],
  [195, "cyan"],
  [255, "blue"],
  [290, "purple"],
  [335, "pink"],
  [360, "red"],
];

/**
 * A plain-language description of a color for screen readers: "dark blue", "light gray",
 * "vivid orange". Approximate by design: the hex value is read alongside it.
 */
export function describeColor({ h, s, v, a }: HsvColor): string {
  const parts: string[] = [];
  if (v < 12) parts.push("black");
  else if (s < 10)
    parts.push(v > 92 ? "white" : v > 65 ? "light gray" : v > 35 ? "gray" : "dark gray");
  else {
    if (v < 45) parts.push("dark");
    else if (s < 40 && v > 80) parts.push("light");
    else if (s > 80 && v > 80) parts.push("vivid");
    const hue = hueNames.find(([limit]) => h < limit)?.[1] ?? "red";
    parts.push(hue);
  }
  const name = parts.join(" ");
  return a < 1 ? `${name}, ${Math.round(a * 100)}% opaque` : name;
}
