/**
 * The floating panel style shared by select lists, menus and other popovers: a surface with a
 * border and shadow, stacked above page content. Glass themes add their backdrop blur.
 * Exported so custom overlays match the built-in ones.
 */
export const popoverSurface =
  "z-50 rounded-lg border bg-surface text-surface-foreground shadow-lg backdrop-surface";

/** Shared item style for menus and lists: highlighted with the muted fill on hover or focus. */
export const menuItem = [
  "relative flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-hidden select-none",
  "data-highlighted:bg-muted data-highlighted:text-foreground",
  "data-disabled:pointer-events-none data-disabled:opacity-50",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
];
