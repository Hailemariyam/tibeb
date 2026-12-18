import { SettingsCard, SettingsRow, ThemeOptionPicker } from "@tibeb-ui/pages";
import { SegmentedControl } from "@tibeb-ui/ui";
import { useState } from "react";
import { brandThemes, business } from "./kuraz-settings";

type Mode = "light" | "dark" | "system";
type Density = "comfortable" | "compact";

export default function AppearanceSettingsExample() {
  // A real app applies these to its theme at once and saves them to the account.
  const [mode, setMode] = useState<Mode>("system");
  const [density, setDensity] = useState<Density>("comfortable");
  const [brand, setBrand] = useState("tibeb");
  const theme = brandThemes.find((entry) => entry.value === brand) ?? brandThemes[0];

  return (
    <div className="grid w-full gap-6">
      <SettingsCard
        title="Display"
        description="Saved to your account, so it follows you to other devices."
      >
        <div className="grid gap-4">
          <SettingsRow label="Color mode" description="Match device follows your system setting.">
            <SegmentedControl<Mode>
              value={mode}
              onValueChange={setMode}
              options={[
                { value: "light", label: "Light" },
                { value: "dark", label: "Dark" },
                { value: "system", label: "Match device" },
              ]}
            />
          </SettingsRow>
          <SettingsRow label="Density" description="Compact fits more rows in tables and lists.">
            <SegmentedControl<Density>
              value={density}
              onValueChange={setDensity}
              options={[
                { value: "comfortable", label: "Comfortable" },
                { value: "compact", label: "Compact" },
              ]}
            />
          </SettingsRow>
        </div>
      </SettingsCard>
      <SettingsCard
        title="Invoice color"
        description="Your invoices, receipts and payment page use it. Everyone in the workspace shares it."
      >
        <div className="grid gap-4">
          <ThemeOptionPicker
            aria-label="Invoice color"
            options={brandThemes}
            value={brand}
            onValueChange={setBrand}
          />
          {theme ? (
            <figure className="grid gap-2">
              <figcaption className="text-sm font-medium text-muted-foreground">Preview</figcaption>
              <div className="overflow-hidden rounded-lg border text-sm">
                <div
                  className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 py-3 text-white"
                  style={{ background: theme.colors[0] }}
                >
                  <span className="font-semibold">{business.name}</span>
                  <span>Invoice AB-0412</span>
                </div>
                <div className="h-1" style={{ background: theme.colors[1] }} />
                <div className="flex justify-between gap-4 bg-surface px-4 py-3">
                  <span className="text-muted-foreground">Amount due</span>
                  <span className="font-semibold tabular-nums">ETB 18,400.00</span>
                </div>
              </div>
            </figure>
          ) : null}
        </div>
      </SettingsCard>
    </div>
  );
}
