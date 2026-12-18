import { Field, FieldDescription, FieldLabel, SegmentedControl } from "@tibeb-ui/ui";
import { Monitor, Moon, Sun } from "lucide-react";

export default function SegmentedControlField() {
  return (
    <div className="grid w-full max-w-sm gap-6">
      <Field>
        <FieldLabel>Theme</FieldLabel>
        <SegmentedControl
          name="theme"
          defaultValue="system"
          fullWidth
          options={[
            {
              value: "light",
              label: (
                <>
                  <Sun aria-hidden="true" />
                  Light
                </>
              ),
            },
            {
              value: "dark",
              label: (
                <>
                  <Moon aria-hidden="true" />
                  Dark
                </>
              ),
            },
            {
              value: "system",
              label: (
                <>
                  <Monitor aria-hidden="true" />
                  System
                </>
              ),
            },
          ]}
        />
        <FieldDescription>System follows your device's setting.</FieldDescription>
      </Field>
      <Field>
        <FieldLabel>Invoice layout</FieldLabel>
        <SegmentedControl
          size="sm"
          defaultValue="classic"
          options={[
            { value: "classic", label: "Classic" },
            { value: "compact", label: "Compact" },
            { value: "branded", label: "Branded", disabled: true },
          ]}
        />
        <FieldDescription>Branded layouts come with the Business plan.</FieldDescription>
      </Field>
    </div>
  );
}
