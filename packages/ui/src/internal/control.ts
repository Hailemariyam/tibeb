/**
 * Classes shared by text-entry controls (Input, Textarea, SelectTrigger) so they look and
 * behave the same: surface fill, input-colored border, ring on keyboard focus, destructive
 * border when `aria-invalid`, dimmed when disabled.
 */
export const controlSurface = [
  "w-full min-w-0 rounded-lg border border-input bg-surface text-surface-foreground shadow-xs backdrop-surface",
  "transition-[border-color,box-shadow] duration-150 motion-reduce:transition-none",
  // Focus turns the border to the ring color (checked for 3:1 contrast) and adds a soft halo.
  // `outline-hidden` keeps a real outline for Windows High Contrast, where shadows are dropped.
  "outline-hidden focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20",
  "aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 aria-invalid:focus-visible:border-destructive",
  "disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-50",
];

/**
 * Sizes for single-line controls. Mobile browsers zoom into inputs with text smaller than
 * 16px, so text starts at `text-base` and shrinks from the `sm` breakpoint.
 */
export const controlSizes = {
  sm: "h-control-sm px-2.5 text-base sm:text-sm",
  md: "h-control-md px-3 text-base sm:text-sm",
  lg: "h-control-lg px-3.5 text-base",
} as const;

/**
 * Enlarges the pointer target of small controls (checkbox, radio, switch thumb) to at least
 * 24×24 CSS pixels for WCAG 2.5.8 without changing their visual size.
 */
export const expandedHitArea = "relative after:absolute after:-inset-1 after:content-['']";
