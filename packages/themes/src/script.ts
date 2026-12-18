import type { ResolvedThemeMode, Theme, ThemeMode } from "@tibeb-ui/core";

export const DEFAULT_STORAGE_KEY = "tibeb-theme-mode";

/**
 * Whether a value is a mode: light, dark, system, or one of `customModes` (for example the
 * keys of `theme.customModes`).
 */
export function isThemeMode(
  value: unknown,
  customModes: readonly string[] = [],
): value is ThemeMode {
  return (
    value === "light" ||
    value === "dark" ||
    value === "system" ||
    (typeof value === "string" && customModes.includes(value))
  );
}

export interface ThemeScriptOptions {
  /** Where the user's choice is stored. `null` disables persistence. */
  storageKey?: string | null;
  /** Mode used when nothing is stored. Defaults to the theme's default mode, then `system`. */
  defaultMode?: ThemeMode;
  /** The theme, so a stored custom mode also applies before first paint. */
  theme?: Theme;
}

/**
 * A tiny blocking script that applies the stored mode before the first paint, which prevents a
 * flash of the wrong color scheme. Inline it in the document `<head>`; the output contains only
 * JSON-serialized configuration, never user content.
 */
export function getThemeScript(options: ThemeScriptOptions = {}): string {
  const { storageKey = DEFAULT_STORAGE_KEY, theme } = options;
  const custom: Record<string, ResolvedThemeMode> = {};
  for (const [name, mode] of Object.entries(theme?.customModes ?? {})) custom[name] = mode.base;
  const defaultMode = options.defaultMode ?? theme?.defaultMode ?? "system";
  if (!isThemeMode(defaultMode, Object.keys(custom))) {
    throw new Error(`[tibeb] Invalid default mode ${JSON.stringify(defaultMode)}.`);
  }
  const config = JSON.stringify({ key: storageKey, mode: defaultMode, custom }).replace(
    /</g,
    "\\u003c",
  );
  return (
    `(function(){try{var c=${config};var m=null;` +
    `if(c.key){try{m=window.localStorage.getItem(c.key)}catch(e){}}` +
    `var own=function(v){return typeof v==="string"&&Object.prototype.hasOwnProperty.call(c.custom,v)};` +
    `if(m!=="light"&&m!=="dark"&&m!=="system"&&!own(m))m=c.mode;` +
    `var b=own(m)?c.custom[m]:null;` +
    `var r=b||(m==="system"?(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):m);` +
    `var d=document.documentElement;d.classList.toggle("dark",r==="dark");d.style.colorScheme=r;` +
    `d.setAttribute("data-mode",b?m:r);` +
    `}catch(e){}})();`
  );
}
