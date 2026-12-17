import { createContext, use } from "react";
import type { AdminSettings } from "./settings.js";

export interface AppearanceContextValue {
  settings: AdminSettings;
  update: (change: Partial<AdminSettings>) => void;
  reset: () => void;
  /** Opens the customizer drawer. */
  openCustomizer: () => void;
}

export const AppearanceContext = createContext<AppearanceContextValue | null>(null);
AppearanceContext.displayName = "AppearanceContext";

/** The admin's appearance settings and the customizer, for the Appearance settings page. */
export function useAppearance(): AppearanceContextValue {
  const value = use(AppearanceContext);
  if (!value) throw new Error("useAppearance must be used inside <AdminApp>.");
  return value;
}
