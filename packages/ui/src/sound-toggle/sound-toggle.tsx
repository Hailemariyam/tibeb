"use client";

import { useSound } from "@tibeb-ui/sound";
import { Volume2, VolumeOff } from "lucide-react";
import { IconButton, type IconButtonProps } from "../icon-button/icon-button.js";

export interface SoundToggleProps extends Omit<
  IconButtonProps,
  "label" | "children" | "onClick" | "sound"
> {
  /** Accessible name. The pressed state says whether sound is on. Defaults to "Sound effects". */
  label?: string;
}

/**
 * Turns interface sounds on and off. It is a toggle button: `aria-pressed` reports the state and
 * the name stays the same. Renders nothing outside a SoundProvider or without audio support.
 */
export function SoundToggle({ label = "Sound effects", ...props }: SoundToggleProps) {
  const { enabled, setEnabled, preview, available } = useSound();
  if (!available) return null;
  return (
    <IconButton
      label={label}
      aria-pressed={enabled}
      data-slot="sound-toggle"
      sound={false}
      onClick={() => {
        setEnabled(!enabled);
        // Confirm the change audibly only when turning sound on.
        if (!enabled) preview("toggleOn");
      }}
      {...props}
    >
      {enabled ? <Volume2 /> : <VolumeOff />}
    </IconButton>
  );
}
