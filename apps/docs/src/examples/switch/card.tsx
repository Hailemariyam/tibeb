import { Badge, Label, Switch } from "@tibeb-ui/ui";
import { useState } from "react";

export default function SwitchCard() {
  const [enabled, setEnabled] = useState(true);

  return (
    // The card is the label, so a click anywhere on it flips the switch.
    <Label
      htmlFor="two-step"
      className="flex w-full max-w-md items-start gap-4 rounded-lg border bg-surface p-4 font-normal shadow-xs transition-colors hover:bg-muted/50 motion-reduce:transition-none has-data-[state=checked]:border-primary has-data-[state=checked]:bg-primary-soft/50"
    >
      <span className="grid flex-1 gap-1">
        <span className="flex items-center gap-2">
          <span id="two-step-title" className="font-medium">
            Two-step verification
          </span>
          {/* The switch announces its own state, so the badge is for sighted users only. */}
          <Badge aria-hidden="true" tone={enabled ? "success" : "neutral"} size="sm">
            {enabled ? "On" : "Off"}
          </Badge>
        </span>
        <span id="two-step-detail" className="text-muted-foreground">
          Ask for a code sent by SMS when someone signs in on a new device.
        </span>
      </span>
      <Switch
        id="two-step"
        checked={enabled}
        onCheckedChange={setEnabled}
        aria-labelledby="two-step-title"
        aria-describedby="two-step-detail"
      />
    </Label>
  );
}
