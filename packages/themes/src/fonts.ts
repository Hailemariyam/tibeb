/** Fallback stacks appended to custom font families. They include Ethiopic-capable fonts. */
export const SANS_FALLBACK =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", "Noto Sans Ethiopic", "Nyala", "Helvetica Neue", Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji"';

export const SERIF_FALLBACK =
  'ui-serif, Georgia, Cambria, "Times New Roman", "Noto Serif Ethiopic", serif';

export const MONO_FALLBACK =
  'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace';

const GENERIC_FAMILIES = new Set([
  "serif",
  "sans-serif",
  "monospace",
  "cursive",
  "fantasy",
  "system-ui",
  "ui-sans-serif",
  "ui-serif",
  "ui-monospace",
  "ui-rounded",
]);

/**
 * Turn a single family name into a complete stack: `fontStack("Inter")` →
 * `"Inter", ui-sans-serif, system-ui, …`. Values that already contain a comma are treated
 * as complete stacks and returned unchanged.
 */
export function fontStack(family: string, fallback: string = SANS_FALLBACK): string {
  const value = family.trim();
  if (value.includes(",")) return value;
  if (GENERIC_FAMILIES.has(value)) return `${value}, ${fallback}`;
  const quoted = /^["'].*["']$/.test(value) ? value : `"${value}"`;
  return `${quoted}, ${fallback}`;
}
