import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@tibeb-ui/overlays";
import { useOptionalTheme } from "@tibeb-ui/themes";
import { Button, Label, SegmentedControl, Switch } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { Check, Monitor, Moon, RotateCcw, Sun } from "lucide-react";
import { useId, useRef, type ReactNode } from "react";
import {
  densityOptions,
  layoutOptions,
  presetOptions,
  radiusOptions,
  type AdminSettings,
} from "../state/settings.js";

export interface AppearanceControlsProps {
  settings: AdminSettings;
  onChange: (change: Partial<AdminSettings>) => void;
  /** Lay the groups out in two columns where there is room, for the settings page. */
  wide?: boolean;
}

function Group({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className="grid content-start gap-2.5">
      <div>
        <p id={id} className="text-sm font-medium">
          {title}
        </p>
        {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      </div>
      {children}
    </div>
  );
}

/** A miniature of each layout, drawn with theme colors. */
function LayoutPreview({ layout }: { layout: AdminSettings["layout"] }) {
  const bar = "rounded-[2px] bg-muted-foreground/30";
  return (
    <span
      aria-hidden="true"
      className="flex h-12 w-full overflow-hidden rounded-md border bg-background p-1"
    >
      {layout === "sidebar" ? (
        <>
          <span className="me-1 grid w-1/4 content-start gap-0.5 rounded-[2px] bg-muted p-0.5">
            <span className={cn(bar, "h-1 bg-primary/70")} />
            <span className={cn(bar, "h-1")} />
            <span className={cn(bar, "h-1")} />
          </span>
          <span className="grid flex-1 grid-rows-[0.25rem_1fr] gap-1">
            <span className={cn(bar, "h-1")} />
            <span className="rounded-[2px] bg-muted/70" />
          </span>
        </>
      ) : layout === "split" ? (
        <>
          <span className="me-0.5 grid w-2 content-start gap-0.5 rounded-[2px] bg-primary/25 p-0.5">
            <span className="size-1 rounded-full bg-primary/70" />
            <span className="size-1 rounded-full bg-muted-foreground/40" />
          </span>
          <span className="me-1 grid w-1/5 content-start gap-0.5 rounded-[2px] bg-muted p-0.5">
            <span className={cn(bar, "h-1")} />
            <span className={cn(bar, "h-1")} />
          </span>
          <span className="flex-1 rounded-[2px] bg-muted/70" />
        </>
      ) : layout === "horizontal" ? (
        <span className="grid flex-1 grid-rows-[0.375rem_1fr] gap-1">
          <span className="flex gap-0.5">
            <span className="w-2 rounded-[2px] bg-primary/70" />
            <span className={cn(bar, "w-3")} />
            <span className={cn(bar, "w-3")} />
            <span className={cn(bar, "w-3")} />
          </span>
          <span className="rounded-[2px] bg-muted/70" />
        </span>
      ) : layout === "topbar" ? (
        <span className="grid flex-1 grid-rows-[0.375rem_0.25rem_1fr] gap-0.5">
          <span className="flex gap-0.5">
            <span className="w-2 rounded-[2px] bg-primary/70" />
            <span className={cn(bar, "w-4")} />
            <span className={cn(bar, "w-4")} />
          </span>
          <span className="flex gap-0.5 ps-3">
            <span className={cn(bar, "w-3")} />
            <span className={cn(bar, "w-3")} />
          </span>
          <span className="rounded-[2px] bg-muted/70" />
        </span>
      ) : (
        <span className="grid flex-1 grid-rows-[0.375rem_1fr] gap-1">
          <span className="flex justify-between">
            <span className="w-2 rounded-[2px] bg-primary/70" />
            <span className={cn(bar, "w-2")} />
          </span>
          <span className="rounded-[2px] bg-muted/70" />
        </span>
      )}
    </span>
  );
}

/** Radio cards: native radios, so arrow keys and screen readers work as expected. */
function ChoiceCard({
  name,
  checked,
  onSelect,
  children,
  className,
}: {
  name: string;
  checked: boolean;
  onSelect: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label
      className={cn(
        "relative grid cursor-pointer gap-2 rounded-lg border bg-surface p-2 text-xs transition-colors",
        "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring",
        checked ? "border-primary ring-1 ring-primary" : "hover:border-primary/50",
        className,
      )}
    >
      <input type="radio" name={name} checked={checked} onChange={onSelect} className="sr-only" />
      {children}
      {checked ? (
        <span
          aria-hidden="true"
          className="absolute end-1.5 top-1.5 grid size-4 place-items-center rounded-full bg-primary text-primary-foreground"
        >
          <Check className="size-2.5" strokeWidth={3} />
        </span>
      ) : null}
    </label>
  );
}

/**
 * Every appearance setting: color theme and mode, layout, sidebar, width, density, corners and
 * the side panel. Changes apply at once. Used in the customizer drawer and on the settings page.
 */
export function AppearanceControls({ settings, onChange, wide = false }: AppearanceControlsProps) {
  const id = useId();
  const theme = useOptionalTheme();
  return (
    <div className={cn("grid gap-6", wide && "@3xl/page:grid-cols-2 @3xl/page:gap-x-10")}>
      <Group title="Color theme" hint="Every color comes from the theme, charts included.">
        <div className="grid grid-cols-2 gap-2 @xs:grid-cols-3">
          {presetOptions.map((preset) => (
            <ChoiceCard
              key={preset.value}
              name={`${id}-preset`}
              checked={settings.preset === preset.value}
              onSelect={() => onChange({ preset: preset.value })}
            >
              <span aria-hidden="true" className="flex h-8 overflow-hidden rounded-md border">
                {/* Preset colors are previews of other themes, not interface colors. */}
                <span className="flex-[2]" style={{ background: preset.swatch[0] }} />
                <span className="flex-1" style={{ background: preset.swatch[1] }} />
                <span className="flex-1" style={{ background: preset.swatch[2] }} />
              </span>
              <span className="font-medium">{preset.label}</span>
            </ChoiceCard>
          ))}
        </div>
      </Group>

      {theme ? (
        <Group title="Mode">
          <SegmentedControl
            aria-label="Mode"
            value={theme.mode === "light" || theme.mode === "dark" ? theme.mode : "system"}
            onValueChange={(mode) => theme.setMode(mode)}
            options={[
              {
                value: "light",
                label: (
                  <>
                    <Sun aria-hidden="true" className="size-3.5" />
                    Light
                  </>
                ),
              },
              {
                value: "dark",
                label: (
                  <>
                    <Moon aria-hidden="true" className="size-3.5" />
                    Dark
                  </>
                ),
              },
              {
                value: "system",
                label: (
                  <>
                    <Monitor aria-hidden="true" className="size-3.5" />
                    System
                  </>
                ),
              },
            ]}
          />
        </Group>
      ) : null}

      <Group title="Layout" hint="Where the navigation lives.">
        <div className="grid grid-cols-2 gap-2 @xs:grid-cols-3">
          {layoutOptions.map((layout) => (
            <ChoiceCard
              key={layout.value}
              name={`${id}-layout`}
              checked={settings.layout === layout.value}
              onSelect={() => onChange({ layout: layout.value })}
            >
              <LayoutPreview layout={layout.value} />
              <span className="font-medium">{layout.label}</span>
              <span className="sr-only">{layout.description}</span>
            </ChoiceCard>
          ))}
        </div>
      </Group>

      {settings.layout === "sidebar" ? (
        <Group title="Sidebar">
          <SegmentedControl
            aria-label="Sidebar"
            value={settings.sidebar}
            onValueChange={(sidebar) => onChange({ sidebar })}
            options={[
              { value: "expanded", label: "Labels" },
              { value: "collapsible", label: "Collapsible" },
              { value: "mini", label: "Icons" },
            ]}
          />
        </Group>
      ) : null}

      <Group title="Content width">
        <SegmentedControl
          aria-label="Content width"
          value={settings.content}
          onValueChange={(content) => onChange({ content })}
          options={[
            { value: "full", label: "Full" },
            { value: "contained", label: "Centered" },
          ]}
        />
      </Group>

      <Group title="Density" hint="Spacing and control heights.">
        <SegmentedControl
          aria-label="Density"
          value={settings.density}
          onValueChange={(density) => onChange({ density })}
          options={densityOptions}
        />
      </Group>

      <Group title="Corners">
        <SegmentedControl
          aria-label="Corners"
          value={settings.radius}
          onValueChange={(radius) => onChange({ radius })}
          options={radiusOptions}
        />
      </Group>

      <div className="flex items-center justify-between gap-4 rounded-lg border p-3">
        <div>
          <Label htmlFor={`${id}-panel`}>Atelier pulse panel</Label>
          <p className="text-xs text-muted-foreground">
            Goals, activity and who is online, beside every page.
          </p>
        </div>
        <Switch
          id={`${id}-panel`}
          checked={settings.panel}
          onCheckedChange={(panel) => onChange({ panel })}
        />
      </div>
    </div>
  );
}

export interface CustomizerDrawerProps extends AppearanceControlsProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onReset: () => void;
  /**
   * Where focus goes on close when the control that opened the drawer is gone, such as an
   * option of the command palette, which closes first.
   */
  fallbackFocus?: () => HTMLElement | null;
}

/** The appearance settings in a drawer, opened from the header's palette button. */
export function CustomizerDrawer({
  open,
  onOpenChange,
  onReset,
  settings,
  onChange,
  fallbackFocus,
}: CustomizerDrawerProps) {
  const opener = useRef<Element | null>(null);
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent
        side="end"
        size="sm"
        className="@container"
        // Runs before focus moves in, so the opener is still the focused element.
        onOpenAutoFocus={() => {
          opener.current = document.activeElement;
        }}
        // A drawer opened from state has no trigger to return to, so return focus by hand.
        onCloseAutoFocus={(event) => {
          const target = opener.current;
          opener.current = null;
          const next =
            target instanceof HTMLElement && target.isConnected ? target : fallbackFocus?.();
          if (next?.isConnected) {
            event.preventDefault();
            next.focus();
          }
        }}
      >
        <DrawerHeader>
          <DrawerTitle>Customize</DrawerTitle>
          <DrawerDescription>
            Make the admin yours. Changes apply at once and are remembered on this device.
          </DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <AppearanceControls settings={settings} onChange={onChange} />
        </DrawerBody>
        <DrawerFooter>
          <Button variant="ghost" startIcon={<RotateCcw />} onClick={onReset}>
            Reset to defaults
          </Button>
          <Button onClick={() => onOpenChange(false)}>Done</Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
