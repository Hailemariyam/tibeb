"use client";

import type { ResolvedThemeMode, Theme, ThemeMode } from "@tibeb/core";
import { useIsomorphicLayoutEffect, usePrefersDarkMode } from "@tibeb/hooks";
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
import {
  DEFAULT_STORAGE_KEY,
  getThemeScript,
  isThemeMode,
  type ThemeScriptOptions,
} from "./script.js";

export interface ThemeContextValue {
  /** The active theme. */
  theme: Theme;
  /** The user's preference, which may be `system`. */
  mode: ThemeMode;
  /** The mode actually applied: `light` or `dark`. */
  resolvedMode: ResolvedThemeMode;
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

function readStoredMode(key: string): ThemeMode | null {
  try {
    const value = window.localStorage.getItem(key);
    return isThemeMode(value) ? value : null;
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
  const mode = controlledMode ?? storedMode ?? localMode ?? defaultMode ?? theme.defaultMode;

  const prefersDark = usePrefersDarkMode();
  const resolvedMode: ResolvedThemeMode =
    mode === "system" ? (prefersDark ? "dark" : "light") : mode;

  const setMode = useCallback(
    (next: ThemeMode) => {
      if (!isThemeMode(next)) {
        throw new Error(`[tibeb] Invalid theme mode ${JSON.stringify(next)}.`);
      }
      if (controlledMode === undefined) {
        setLocalMode(next);
        if (storageKey) writeStoredMode(storageKey, next);
      }
      onModeChange?.(next);
    },
    [controlledMode, storageKey, onModeChange],
  );

  useIsomorphicLayoutEffect(() => {
    const root = document.documentElement;
    const restoreTransitions = disableTransitionOnChange ? suspendTransitions() : undefined;
    root.classList.toggle("dark", resolvedMode === "dark");
    root.style.colorScheme = resolvedMode;
    root.dataset.theme = theme.name;
    restoreTransitions?.();
  }, [resolvedMode, theme.name, disableTransitionOnChange]);

  const css = useMemo(() => themeToCss(theme), [theme]);
  const value = useMemo<ThemeContextValue>(
    () => ({ theme, mode, resolvedMode, setMode }),
    [theme, mode, resolvedMode, setMode],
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
  /** Mode for this region. Defaults to the surrounding provider's resolved mode. */
  mode?: ResolvedThemeMode;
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
  const mode = modeProp ?? context?.resolvedMode ?? "light";
  const variables = useMemo(() => themeToCssVariables(theme, mode), [theme, mode]);

  const scopeStyle: CSSProperties = {
    ...(variables as CSSProperties),
    colorScheme: mode,
    color: "var(--tb-foreground)",
    fontFamily: "var(--tb-font-sans)",
    lineHeight: "var(--tb-line-height)",
    ...style,
  };

  return (
    <div
      data-theme={theme.name}
      {...props}
      className={className ? `${mode} ${className}` : mode}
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
  return <script nonce={nonce} dangerouslySetInnerHTML={{ __html: getThemeScript(options) }} />;
}
