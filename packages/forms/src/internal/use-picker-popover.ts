"use client";

import { useControllableState } from "@tibeb-ui/hooks";
import { useSound } from "@tibeb-ui/sound";
import type { FocusEvent } from "react";

export interface PickerPopoverOptions {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onBlur?: (event: FocusEvent<HTMLButtonElement>) => void;
}

/**
 * State shared by the pickers: open state that stays silent when a pick closes it (the pick
 * already made a sound) but plays "close" when the user dismisses it, and a blur that only
 * counts once the popover is closed, so validation does not fire while the user is choosing.
 */
export function usePickerPopover({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  onBlur,
}: PickerPopoverOptions) {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const { play } = useSound();
  return {
    open,
    setOpen,
    popoverProps: {
      open,
      closeSound: false as const,
      onOpenChange: (next: boolean) => {
        if (!next) play("close");
        setOpen(next);
      },
    },
    handleBlur: (event: FocusEvent<HTMLButtonElement>) => {
      if (!open) onBlur?.(event);
    },
  };
}
