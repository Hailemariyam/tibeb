"use client";

import { useRef } from "react";

interface AutoFocusHandlers {
  onOpenAutoFocus: () => void;
  onCloseAutoFocus: (event: Event) => void;
}

/**
 * Radix returns focus to a dialog's Trigger when it closes. Dialogs opened another way (a
 * keyboard shortcut, `useConfirm()`, a menu item that has since unmounted) have no trigger and
 * focus would fall to <body>. These handlers remember what had focus when the dialog opened
 * and restore it, if it is still in the document.
 */
export function useReturnFocus(): AutoFocusHandlers {
  const returnTo = useRef<HTMLElement | null>(null);
  return {
    // Radix calls this before moving focus in, so activeElement is still the element to return to.
    onOpenAutoFocus: () => {
      const active = document.activeElement;
      returnTo.current = active instanceof HTMLElement && active !== document.body ? active : null;
    },
    onCloseAutoFocus: (event) => {
      const target = returnTo.current;
      returnTo.current = null;
      // A caller's own handler already placed focus.
      if (event.defaultPrevented) return;
      if (target?.isConnected) {
        event.preventDefault();
        target.focus();
      }
    },
  };
}
