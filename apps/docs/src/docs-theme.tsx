import type { Density, RadiusPreset } from "@tibeb/core";
import { createTheme, isThemePresetName, ThemeProvider, type ThemePresetName } from "@tibeb/themes";
import { createContext, use, useEffect, useMemo, useState, type ReactNode } from "react";

export interface DocsThemeSettings {
  preset: ThemePresetName;
  /** `preset` keeps the preset's own value. */
  radius: RadiusPreset | "preset";
  density: Density | "preset";
}

interface DocsThemeContextValue {
  settings: DocsThemeSettings;
  update: (patch: Partial<DocsThemeSettings>) => void;
  reset: () => void;
}

const STORAGE_KEY = "tibeb-docs-theme";
const DEFAULT_SETTINGS: DocsThemeSettings = {
  preset: "modern-saas",
  radius: "preset",
  density: "preset",
};

const RADII = new Set(["none", "small", "medium", "large", "xl", "preset"]);
const DENSITIES = new Set(["compact", "comfortable", "spacious", "preset"]);

function readSettings(): DocsThemeSettings {
  try {
    const raw: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null");
    if (raw && typeof raw === "object") {
      const value = raw as Record<string, unknown>;
      return {
        preset: isThemePresetName(value.preset) ? value.preset : DEFAULT_SETTINGS.preset,
        radius: RADII.has(value.radius as string)
          ? (value.radius as DocsThemeSettings["radius"])
          : "preset",
        density: DENSITIES.has(value.density as string)
          ? (value.density as DocsThemeSettings["density"])
          : "preset",
      };
    }
  } catch {
    // Ignore unreadable settings and fall back to the defaults.
  }
  return DEFAULT_SETTINGS;
}

const DocsThemeContext = createContext<DocsThemeContextValue | null>(null);

/** Holds the documentation site's theme playground settings and applies them. */
export function DocsThemeProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<DocsThemeSettings>(readSettings);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Persistence is optional.
    }
  }, [settings]);

  const theme = useMemo(
    () =>
      createTheme({
        preset: settings.preset,
        appearance: {
          radius: settings.radius === "preset" ? undefined : settings.radius,
          density: settings.density === "preset" ? undefined : settings.density,
        },
      }),
    [settings],
  );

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
      <ThemeProvider theme={theme} storageKey="tibeb-docs-mode" disableTransitionOnChange>
        {children}
      </ThemeProvider>
    </DocsThemeContext>
  );
}

export function useDocsTheme(): DocsThemeContextValue {
  const value = use(DocsThemeContext);
  if (!value) throw new Error("useDocsTheme must be used within <DocsThemeProvider>");
  return value;
}
