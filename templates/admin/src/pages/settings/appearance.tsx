import { toast } from "@tibeb-ui/feedback";
import { Button } from "@tibeb-ui/ui";
import { PanelRightOpen, RotateCcw } from "lucide-react";
import { AppearanceControls } from "../../components/appearance.js";
import { presetOptions } from "../../state/settings.js";
import { useAppearance } from "../../state/appearance.js";
import { SettingsCard } from "./shared.js";

/** The same controls as the customizer, laid out for the page. */
export function AppearanceSettings() {
  const { settings, update, reset, openCustomizer } = useAppearance();
  const preset = presetOptions.find((option) => option.value === settings.preset);
  return (
    <SettingsCard
      title="Look and layout"
      description={`${preset?.label ?? "Custom"} theme, ${settings.layout.replace("-", " ")} layout, ${settings.density} density. Saved on this device.`}
      footer={
        <>
          <Button
            variant="ghost"
            startIcon={<RotateCcw />}
            className="me-auto"
            onClick={() => {
              reset();
              toast.success("Appearance reset to the atelier defaults");
            }}
          >
            Reset to defaults
          </Button>
          <Button variant="outline" startIcon={<PanelRightOpen />} onClick={openCustomizer}>
            Open the customizer
          </Button>
        </>
      }
    >
      <AppearanceControls wide settings={settings} onChange={update} />
    </SettingsCard>
  );
}
