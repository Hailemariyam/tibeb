"use client";

import type { ResolvedThemeMode, Theme, ThemeMode } from "@tibeb-ui/core";
import { useIsomorphicLayoutEffect, usePrefersDarkMode } from "@tibeb-ui/hooks";
import {
  createContext,
  use,
  useCallback,
  useMemo,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createTheme } from "./create-theme.js";
import { themeToCss, themeToCssVariables } from "./css.js";
import { hasPalette, paletteColorScheme, type ThemePaletteName } from "./palettes.js";
import {
  DEFAULT_STORAGE_KEY,
  getThemeScript,
  isThemeMode,
  type ThemeScriptOptions,
} from "./script.js";

export interface ThemeContextValue {
  /** The active theme. */
  theme: Theme;
  /** The user's preference: light, dark, system or a custom mode name. */
  mode: ThemeMode;
  /** The color scheme actually applied: `light` or `dark`. A custom mode reports its base. */
  resolvedMode: ResolvedThemeMode;
  /** The palette actually applied: `light`, `dark` or a custom mode name. */
  activeMode: ThemePaletteName;
  /** Change the preference. Throws for a name the theme does not define. */
  setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);
ThemeContext.displayName = "ThemeContext";

let defaultTheme: Theme | undefined;
function getDefaultTheme(): Theme {
  defaultTheme ??= createTheme();
  return defaultTheme;
}

// Mode persistence: a tiny external store over localStorage that also follows other tabs.
const storageListeners = new Set<() => void>();

function readStoredMode(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStoredMode(key: string, mode: ThemeMode): void {
  try {
    window.localStorage.setItem(key, mode);
  } catch {
    // Storage can be unavailable (privacy settings, quotas). The in-memory state still applies.
  }
  storageListeners.forEach((listener) => listener());
}

function subscribeToStorage(listener: () => void): () => void {
  storageListeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    storageListeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function suspendTransitions(): () => void {
  const style = document.createElement("style");
  style.appendChild(document.createTextNode("*,*::before,*::after{transition:none!important}"));
  document.head.appendChild(style);
  return () => {
    // Force a style recalculation so the change lands without transitions, then restore them.
    window.getComputedStyle(document.body).getPropertyValue("opacity");
    setTimeout(() => style.remove(), 1);
  };
}

export interface ThemeProviderProps {
  children?: ReactNode;
  /** The theme to apply. Defaults to `createTheme()` (the Modern SaaS preset). */
  theme?: Theme;
  /** Mode used when the user has no stored preference. Defaults to `theme.defaultMode`. */
  defaultMode?: ThemeMode;
  /** Controlled mode. When set, the provider does not store the preference itself. */
  mode?: ThemeMode;
  onModeChange?: (mode: ThemeMode) => void;
  /** localStorage key for the user's preference. `null` disables persistence. */
  storageKey?: string | null;
  /** Suppress CSS transitions while switching modes so colors do not animate. */
  disableTransitionOnChange?: boolean;
  /** Nonce for the generated `<style>` element when a Content Security Policy is used. */
  nonce?: string;
}

/**
 * Applies a theme to the document: writes its CSS variables, toggles the `dark` class on
 * `<html>` and remembers the user's light / dark / system preference.
 *
 * Render one provider near the root of the application. Use `ThemeScope` for regions that
 * need a different theme or mode.
 */
export function ThemeProvider({
  children,
  theme: themeProp,
  defaultMode,
  mode: controlledMode,
  onModeChange,
  storageKey = DEFAULT_STORAGE_KEY,
  disableTransitionOnChange = false,
  nonce,
}: ThemeProviderProps) {
  const theme = themeProp ?? getDefaultTheme();
  const storedMode = useSyncExternalStore(
    subscribeToStorage,
    () => (storageKey ? readStoredMode(storageKey) : null),
    () => null,
  );
  const [localMode, setLocalMode] = useState<ThemeMode | null>(null);
  const customNames = Object.keys(theme.customModes);
  // The first preference this theme understands. A stored custom mode that the current theme
  // lacks (for example after switching themes) falls through to the defaults.
  const mode =
    [controlledMode, storedMode, localMode, defaultMode, theme.defaultMode].find(
      (candidate): candidate is ThemeMode => isThemeMode(candidate, customNames),
    ) ?? "system";

  const prefersDark = usePrefersDarkMode();
  const activeMode: ThemePaletteName = mode === "system" ? (prefersDark ? "dark" : "light") : mode;
  const resolvedMode = paletteColorScheme(theme, activeMode);

  const setMode = useCallback(
    (next: ThemeMode) => {
      if (!isThemeMode(next, Object.keys(theme.customModes))) {
        throw new Error(`[tibeb] Invalid theme mode ${JSON.stringify(next)}.`);
      }
      if (controlledMode === undefined) {
        setLocalMode(next);
        if (storageKey) writeStoredMode(storageKey, next);
      }
      onModeChange?.(next);
    },
    [controlledMode, storageKey, onModeChange, theme.customModes],
  );

  useIsomorphicLayoutEffect(() => {
    const root = document.documentElement;
    const restoreTransitions = disableTransitionOnChange ? suspendTransitions() : undefined;
    root.classList.toggle("dark", resolvedMode === "dark");
    root.style.colorScheme = resolvedMode;
    root.dataset.mode = activeMode;
    root.dataset.theme = theme.name;
    restoreTransitions?.();
  }, [resolvedMode, activeMode, theme.name, disableTransitionOnChange]);

  const css = useMemo(() => themeToCss(theme), [theme]);
  const value = useMemo<ThemeContextValue>(
    () => ({ theme, mode, resolvedMode, activeMode, setMode }),
    [theme, mode, resolvedMode, activeMode, setMode],
  );

  return (
    <ThemeContext value={value}>
      <style nonce={nonce} data-tibeb-theme={theme.name}>
        {css}
      </style>
      {children}
    </ThemeContext>
  );
}

/** Read and change the active theme mode. Must be used inside `ThemeProvider`. */
/**
 * The theme context, or null outside a `ThemeProvider`. For components that offer theme controls
 * only when an application manages themes, such as a dashboard's mode switcher.
 */
export function useOptionalTheme(): ThemeContextValue | null {
  return use(ThemeContext);
}

export function useTheme(): ThemeContextValue {
  const value = use(ThemeContext);
  if (!value) {
    throw new Error("[tibeb] useTheme must be used within <ThemeProvider>.");
  }
  return value;
}

export interface ThemeScopeProps extends ComponentProps<"div"> {
  /** Theme for this region. Defaults to the surrounding provider's theme. */
  theme?: Theme;
  /**
   * Mode for this region: light, dark or one of the theme's custom modes. Defaults to the
   * surrounding provider's active mode when this theme has it, otherwise its color scheme.
   */
  mode?: ThemePaletteName;
}

/**
 * Applies a theme to one region of the page with inline CSS variables, for example a
 * dark preview inside a light page or a side-by-side preset comparison.
 */
export function ThemeScope({
  theme: themeProp,
  mode: modeProp,
  className,
  style,
  ...props
}: ThemeScopeProps) {
  const context = use(ThemeContext);
  const theme = themeProp ?? context?.theme ?? getDefaultTheme();
  const inherited =
    context && hasPalette(theme, context.activeMode) ? context.activeMode : context?.resolvedMode;
  const mode = modeProp ?? inherited ?? "light";
  const colorScheme = paletteColorScheme(theme, mode);
  const variables = useMemo(() => themeToCssVariables(theme, mode), [theme, mode]);

  const scopeStyle: CSSProperties = {
    ...(variables as CSSProperties),
    colorScheme,
    color: "var(--tb-foreground)",
    fontFamily: "var(--tb-font-sans)",
    fontSize: "var(--tb-font-size)",
    fontWeight: "var(--tb-font-weight)",
    letterSpacing: "var(--tb-letter-spacing)",
    lineHeight: "var(--tb-line-height)",
    ...style,
  };

  return (
    <div
      data-theme={theme.name}
      data-mode={mode}
      {...props}
      className={className ? `${colorScheme} ${className}` : colorScheme}
      style={scopeStyle}
    />
  );
}

export interface ThemeScriptProps extends ThemeScriptOptions {
  nonce?: string;
}

/**
 * Inline script that applies the stored mode before first paint. Render it in the document
 * `<head>` of server-rendered apps (for example the Next.js root layout) and add
 * `suppressHydrationWarning` to `<html>`. For Vite apps, inline `getThemeScript()` in index.html.
 */
export function ThemeScript({ nonce, ...options }: ThemeScriptProps) {
  // Pass `theme` when it has custom modes, so a stored custom mode applies before first paint.
  return <script nonce={nonce} dangerouslySetInnerHTML={{ __html: getThemeScript(options) }} />;
}
