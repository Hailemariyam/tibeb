/** Fallback stacks appended to custom font families. They include Ethiopic and Arabic UI fonts. */
export const SANS_FALLBACK =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", "Noto Sans Ethiopic", "Noto Sans Ethiopic Variable", "Nyala", "Noto Sans Arabic", "Noto Naskh Arabic UI", "Helvetica Neue", Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji"';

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
  if (/^["'].*["']$/.test(value)) return `${value}, ${fallback}`;
  // Self-hosted variable fonts (fontsource and similar) register as "<Family> Variable", so the
  // stack accepts either name and the preset font works however the app loads it.
  const variable = value.endsWith(" Variable") ? "" : `, "${value} Variable"`;
  return `"${value}"${variable}, ${fallback}`;
}
