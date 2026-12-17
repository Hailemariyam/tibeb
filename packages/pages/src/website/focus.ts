/**
 * Callback refs for content that replaces the focused element, such as a confirmation that
 * replaces a submitted form. When the focused element is removed, focus falls to the page
 * body; these put it back on the new content. Focus the user moved elsewhere is left alone.
 */

function focusWasLost(): boolean {
  const active = document.activeElement;
  return active === null || active === document.body;
}

/** Focuses the element itself (give it `tabIndex={-1}`). */
export function focusIfLost(node: HTMLElement | null) {
  if (node && focusWasLost()) node.focus();
}

/** Focuses the first enabled field inside the element. */
export function focusFirstFieldIfLost(node: HTMLElement | null) {
  if (!node || !focusWasLost()) return;
  node
    .querySelector<HTMLElement>(
      "input:not([type='hidden']):not(:disabled), textarea:not(:disabled), button[role='combobox']:not(:disabled)",
    )
    ?.focus();
}
