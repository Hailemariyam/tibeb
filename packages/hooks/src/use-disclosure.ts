"use client";

import { useCallback } from "react";
import { useControllableState } from "./use-controllable-state.js";

export interface UseDisclosureOptions {
  /** Controlled open state. */
  open?: boolean | undefined;
  /** Initial open state for uncontrolled usage. Defaults to `false`. */
  defaultOpen?: boolean;
  onOpenChange?: ((open: boolean) => void) | undefined;
}

export interface UseDisclosureReturn {
  open: boolean;
  setOpen: (open: boolean) => void;
  onOpen: () => void;
  onClose: () => void;
  onToggle: () => void;
}

/** Open/closed state for menus, drawers, dialogs and collapsible sections. */
export function useDisclosure(options: UseDisclosureOptions = {}): UseDisclosureReturn {
  const [open, setOpenState] = useControllableState({
    value: options.open,
    defaultValue: options.defaultOpen ?? false,
    onChange: options.onOpenChange,
  });

  const setOpen = useCallback((next: boolean) => setOpenState(next), [setOpenState]);
  const onOpen = useCallback(() => setOpenState(true), [setOpenState]);
  const onClose = useCallback(() => setOpenState(false), [setOpenState]);
  const onToggle = useCallback(() => setOpenState((prev) => !prev), [setOpenState]);

  return { open, setOpen, onOpen, onClose, onToggle };
}
