import type { Density, RadiusPreset } from "@tibeb-ui/core";
import type { DashboardLayoutType, SidebarMode } from "@tibeb-ui/dashboard";
import type { ThemePresetName } from "@tibeb-ui/themes";
import { useCallback, useState } from "react";

/** How the admin looks: everything the customizer and the Appearance settings change. */
export interface AdminSettings {
  layout: Exclude<DashboardLayoutType, "custom">;
  sidebar: SidebarMode;
  content: "contained" | "full";
  preset: ThemePresetName;
  density: Density;
  radius: RadiusPreset;
  /** Show the side panel with activity, goals and the team. */
  panel: boolean;
}

export const defaultSettings: AdminSettings = {
  layout: "sidebar",
  sidebar: "collapsible",
  content: "full",
  preset: "luxury",
  density: "comfortable",
  radius: "medium",
  panel: true,
};

export const layoutOptions: ReadonlyArray<{
  value: AdminSettings["layout"];
  label: string;
  description: string;
}> = [
  { value: "sidebar", label: "Sidebar", description: "Navigation in a collapsible column." },
  { value: "split", label: "Split", description: "Sections in a rail, pages beside them." },
  { value: "horizontal", label: "Horizontal", description: "Navigation across the header." },
  { value: "topbar", label: "Top bar", description: "Sections above, pages in a second row." },
  { value: "full-width", label: "Full width", description: "Navigation in a drawer." },
];

export const presetOptions: ReadonlyArray<{
  value: ThemePresetName;
  label: string;
  /** Primary, accent and background swatches for the picker. */
  swatch: readonly [string, string, string];
}> = [
  { value: "luxury", label: "Atelier gold", swatch: ["#8A6A2C", "#6B2E3E", "#FAF7F2"] },
  { value: "modern-saas", label: "Modern", swatch: ["#2563EB", "#7C3AED", "#F8FAFC"] },
  { value: "enterprise", label: "Enterprise", swatch: ["#1E40AF", "#0F766E", "#F5F6F8"] },
  { value: "minimal", label: "Minimal", swatch: ["#18181B", "#3F3F46", "#FFFFFF"] },
  { value: "dashboard", label: "Data", swatch: ["#4F46E5", "#0E7490", "#F3F4F6"] },
  { value: "glassmorphism", label: "Glass", swatch: ["#6D28D9", "#BE185D", "#EEF2FF"] },
  { value: "creative", label: "Creative", swatch: ["#C2185B", "#C2410C", "#FFFBF5"] },
  { value: "material", label: "Material", swatch: ["#6750A4", "#7D5260", "#FEF7FF"] },
];

export const densityOptions: ReadonlyArray<{ value: Density; label: string }> = [
  { value: "compact", label: "Compact" },
  { value: "comfortable", label: "Comfortable" },
  { value: "spacious", label: "Spacious" },
];

export const radiusOptions: ReadonlyArray<{ value: RadiusPreset; label: string }> = [
  { value: "none", label: "Square" },
  { value: "small", label: "Small" },
  { value: "medium", label: "Medium" },
  { value: "large", label: "Large" },
];

function read(storageKey: string | null): AdminSettings {
  if (!storageKey || typeof window === "undefined") return defaultSettings;
  try {
    const stored = window.localStorage.getItem(storageKey);
    if (!stored) return defaultSettings;
    const parsed = JSON.parse(stored) as Partial<AdminSettings>;
    return { ...defaultSettings, ...parsed };
  } catch {
    return defaultSettings;
  }
}

/** The admin's appearance settings, remembered in localStorage when `storageKey` is set. */
export function useAdminSettings(storageKey: string | null) {
  const [settings, setSettings] = useState<AdminSettings>(() => read(storageKey));
  const update = useCallback(
    (change: Partial<AdminSettings>) => {
      setSettings((current) => {
        const next = { ...current, ...change };
        if (storageKey) {
          try {
            window.localStorage.setItem(storageKey, JSON.stringify(next));
          } catch {
            // Storage can be unavailable; the change still applies for this visit.
          }
        }
        return next;
      });
    },
    [storageKey],
  );
  const reset = useCallback(() => update(defaultSettings), [update]);
  return { settings, update, reset };
}
