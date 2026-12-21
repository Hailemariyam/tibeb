"use client";

import { useOptionalTheme } from "@tibeb-ui/themes";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { Monitor, Moon, Palette, Sun } from "lucide-react";
import { defaultDashboardLabels } from "../config/labels.js";
import { useOptionalDashboard } from "../shell/context.js";

export interface ThemeSwitcherProps {
  className?: string;
}

/**
 * Chooses light, dark, system or one of the theme's custom modes. It needs a `ThemeProvider` and
 * renders nothing without one.
 */
export function ThemeSwitcher({ className }: ThemeSwitcherProps) {
  const theme = useOptionalTheme();
  const dashboard = useOptionalDashboard();
  const labels = dashboard?.labels ?? defaultDashboardLabels;
  if (!theme) return null;

  const custom = Object.entries(theme.theme.customModes);
  const Icon =
    theme.mode === "system"
      ? Monitor
      : theme.mode === "dark"
        ? Moon
        : theme.mode === "light"
          ? Sun
          : Palette;
  const modes: { value: string; label: string }[] = [
    { value: "light", label: labels.themeModes.light },
    { value: "dark", label: labels.themeModes.dark },
    { value: "system", label: labels.themeModes.system },
    ...custom.map(([name, mode]) => ({ value: name, label: mode.label })),
  ];
  const currentLabel = modes.find((mode) => mode.value === theme.mode)?.label ?? theme.mode;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        data-slot="theme-switcher"
        aria-label={`${labels.theme}: ${currentLabel}`}
        className={cn(
          "grid size-control-md place-items-center rounded-md text-foreground hover:bg-muted",
          "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
          className,
        )}
      >
        <Icon aria-hidden="true" className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" container={dashboard?.portalContainer} className="w-44">
        <DropdownMenuLabel>{labels.theme}</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={theme.mode} onValueChange={theme.setMode}>
          {modes.map((mode) => (
            <DropdownMenuRadioItem key={mode.value} value={mode.value}>
              {mode.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
