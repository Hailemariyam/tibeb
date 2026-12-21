import type { ThemeMode } from "@tibeb-ui/core";
import { themePresetNames, themePresets, useTheme } from "@tibeb-ui/themes";
import { Button, buttonVariants } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { Monitor, Moon, Palette, RotateCcw, Sun } from "lucide-react";
import { useEffect, useId, useRef, type ChangeEvent } from "react";
import { useDocsTheme, type DocsThemeSettings } from "../docs-theme.js";
import { href } from "../router.js";
import { DEFAULT_SETTINGS } from "../theme-config.js";

const MODES: { mode: ThemeMode; label: string; Icon: typeof Sun }[] = [
  { mode: "light", label: "Light", Icon: Sun },
  { mode: "dark", label: "Dark", Icon: Moon },
  { mode: "system", label: "System", Icon: Monitor },
];

export function ModeToggle() {
  const { mode, setMode } = useTheme();
  return (
    <div role="group" aria-label="Color mode" className="flex items-center rounded-lg border p-0.5">
      {MODES.map(({ mode: value, label, Icon }) => (
        <Button
          key={value}
          variant="ghost"
          size="icon-sm"
          aria-label={label}
          aria-pressed={mode === value}
          title={label}
          className="aria-pressed:bg-muted aria-pressed:text-foreground"
          onClick={() => setMode(value)}
        >
          <Icon />
        </Button>
      ))}
    </div>
  );
}

interface SelectFieldProps<T extends string> {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}

const selectClasses =
  "h-control-md w-full rounded-md border border-input bg-surface px-3 text-sm text-surface-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

function SelectField<T extends string>({ label, value, options, onChange }: SelectFieldProps<T>) {
  const id = useId();
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event: ChangeEvent<HTMLSelectElement>) => onChange(event.target.value as T)}
        className={selectClasses}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function ThemeSettingsFields() {
  const { settings, update, reset } = useDocsTheme();
  const preset = themePresets[settings.preset];
  const branded =
    Object.keys(settings.colors).length > 0 ||
    settings.font !== DEFAULT_SETTINGS.font ||
    settings.fontSize !== DEFAULT_SETTINGS.fontSize ||
    settings.headingWeight !== DEFAULT_SETTINGS.headingWeight ||
    settings.elevation !== DEFAULT_SETTINGS.elevation ||
    settings.borderWidth !== DEFAULT_SETTINGS.borderWidth;

  return (
    <div className="grid gap-4">
      <SelectField
        label="Preset"
        value={settings.preset}
        options={themePresetNames.map((name) => ({ value: name, label: themePresets[name].label }))}
        onChange={(value) => update({ preset: value })}
      />
      <SelectField<DocsThemeSettings["radius"]>
        label="Radius"
        value={settings.radius}
        options={[
          { value: "preset", label: `Preset default (${preset.radius})` },
          { value: "none", label: "None" },
          { value: "small", label: "Small" },
          { value: "medium", label: "Medium" },
          { value: "large", label: "Large" },
          { value: "xl", label: "Extra large" },
        ]}
        onChange={(value) => update({ radius: value })}
      />
      <SelectField<DocsThemeSettings["density"]>
        label="Density"
        value={settings.density}
        options={[
          { value: "preset", label: `Preset default (${preset.density})` },
          { value: "compact", label: "Compact" },
          { value: "comfortable", label: "Comfortable" },
          { value: "spacious", label: "Spacious" },
        ]}
        onChange={(value) => update({ density: value })}
      />
      <SelectField<DocsThemeSettings["dir"]>
        label="Direction"
        value={settings.dir}
        options={[
          { value: "ltr", label: "Left to right" },
          { value: "rtl", label: "Right to left" },
        ]}
        onChange={(value) => update({ dir: value })}
      />
      <p className="text-sm text-muted-foreground">
        {branded ? "Brand colors and type from the theme builder are applied. " : null}
        <a
          href={href("/getting-started/theme-builder")}
          className="font-medium text-primary-emphasis underline underline-offset-4"
        >
          Open the theme builder
        </a>{" "}
        for colors, type and borders.
      </p>
      <Button variant="ghost" size="sm" startIcon={<RotateCcw />} onClick={reset}>
        Reset to defaults
      </Button>
    </div>
  );
}

/** A disclosure panel with the theme playground settings. */
export function CustomizeMenu() {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const details = ref.current;
    if (!details) return;
    const onPointerDown = (event: PointerEvent) => {
      if (details.open && !details.contains(event.target as Node)) details.open = false;
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && details.open) {
        details.open = false;
        details.querySelector("summary")?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    details.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      details.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <details ref={ref} className="relative">
      <summary
        className={cn(
          buttonVariants({ variant: "outline", size: "sm" }),
          "cursor-pointer list-none [&::-webkit-details-marker]:hidden",
        )}
      >
        <Palette />
        <span className="hidden sm:inline">Customize</span>
        <span className="sr-only sm:hidden">Customize theme</span>
      </summary>
      <div className="absolute end-0 top-full z-50 mt-2 w-72 rounded-xl border bg-surface p-4 text-surface-foreground shadow-lg backdrop-surface">
        <p className="mb-4 text-sm text-muted-foreground">
          Every page re-renders with your selection. Nothing is rebuilt: only CSS variables change.
        </p>
        <ThemeSettingsFields />
      </div>
    </details>
  );
}
