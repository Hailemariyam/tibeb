import type { ThemeMode } from "@tibeb/core";

export const DEFAULT_STORAGE_KEY = "tibeb-theme-mode";

export function isThemeMode(value: unknown): value is ThemeMode {
  return value === "light" || value === "dark" || value === "system";
}

export interface ThemeScriptOptions {
  /** Where the user's choice is stored. `null` disables persistence. */
  storageKey?: string | null;
  /** Mode used when nothing is stored. Defaults to `system`. */
  defaultMode?: ThemeMode;
}

/**
 * A tiny blocking script that applies the stored mode before the first paint, which prevents a
 * flash of the wrong color scheme. Inline it in the document `<head>`; the output contains only
 * JSON-serialized configuration, never user content.
 */
export function getThemeScript(options: ThemeScriptOptions = {}): string {
  const { storageKey = DEFAULT_STORAGE_KEY, defaultMode = "system" } = options;
  if (!isThemeMode(defaultMode)) {
    throw new Error(`[tibeb] Invalid default mode ${JSON.stringify(defaultMode)}.`);
  }
  const config = JSON.stringify({ key: storageKey, mode: defaultMode }).replace(/</g, "\\u003c");
  return (
    `(function(){try{var c=${config};var m=null;` +
    `if(c.key){try{m=window.localStorage.getItem(c.key)}catch(e){}}` +
    `if(m!=="light"&&m!=="dark"&&m!=="system")m=c.mode;` +
    `var r=m==="system"?(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):m;` +
    `var d=document.documentElement;d.classList.toggle("dark",r==="dark");d.style.colorScheme=r;` +
    `}catch(e){}})();`
  );
}
