import { createTheme, ThemeProvider } from "@tibeb-ui/themes";
import { DirectionProvider } from "@tibeb-ui/ui";
import { createContext, use, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  DEFAULT_SETTINGS,
  parseSettings,
  toThemeOptions,
  type DocsThemeSettings,
} from "./theme-config.js";

export type { DocsThemeSettings } from "./theme-config.js";

interface DocsThemeContextValue {
  settings: DocsThemeSettings;
  update: (patch: Partial<DocsThemeSettings>) => void;
  reset: () => void;
}

const STORAGE_KEY = "tibeb-docs-theme";

function readSettings(): DocsThemeSettings {
  try {
    return parseSettings(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null"));
  } catch {
    // Ignore unreadable settings and fall back to the defaults.
    return DEFAULT_SETTINGS;
  }
}

const DocsThemeContext = createContext<DocsThemeContextValue | null>(null);

/** Holds the documentation site's theme and direction settings and applies them. */
export function DocsThemeProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<DocsThemeSettings>(readSettings);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Persistence is optional.
    }
  }, [settings]);

  const theme = useMemo(() => createTheme(toThemeOptions(settings)), [settings]);

  const value = useMemo<DocsThemeContextValue>(
    () => ({
      settings,
      update: (patch) => setSettings((current) => ({ ...current, ...patch })),
      reset: () => setSettings(DEFAULT_SETTINGS),
    }),
    [settings],
  );

  return (
    <DocsThemeContext value={value}>
      <DirectionProvider dir={settings.dir}>
        <ThemeProvider theme={theme} storageKey="tibeb-docs-mode" disableTransitionOnChange>
          {children}
        </ThemeProvider>
      </DirectionProvider>
    </DocsThemeContext>
  );
}

export function useDocsTheme(): DocsThemeContextValue {
  const value = use(DocsThemeContext);
  if (!value) throw new Error("useDocsTheme must be used within <DocsThemeProvider>");
  return value;
}
