"use client";

import { useControllableState } from "@tibeb-ui/hooks";
import { useSound, type SoundName } from "@tibeb-ui/sound";
import { useEffect, useRef } from "react";

export interface OverlayStateOptions {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Played when the overlay opens. Defaults to "open"; `false` for silence. */
  openSound?: SoundName | false;
  /** Played when it closes. Defaults to "close"; `false` for silence. */
  closeSound?: SoundName | false;
}

/**
 * Open state for an overlay root, controlled or not, that plays a sound when it opens or closes
 * inside a SoundProvider. Sounds follow the state itself, so overlays opened from code (a
 * shortcut, `useConfirm`) sound the same as ones opened from a trigger. Nothing plays on mount.
 */
export function useOverlayState({
  open,
  defaultOpen = false,
  onOpenChange,
  openSound = "open",
  closeSound = "close",
}: OverlayStateOptions) {
  const [state, setState] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const { play } = useSound();
  const previous = useRef(state);
  useEffect(() => {
    if (previous.current === state) return;
    previous.current = state;
    const sound = state ? openSound : closeSound;
    if (sound) play(sound);
  }, [state, play, openSound, closeSound]);
  return [state, setState] as const;
}
