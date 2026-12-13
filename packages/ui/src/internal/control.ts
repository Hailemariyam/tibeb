/**
 * Classes shared by text-entry controls (Input, Textarea, SelectTrigger) so they look and
 * behave the same: surface fill, input-colored border, ring on keyboard focus, destructive
 * border when `aria-invalid`, dimmed when disabled.
 */
export const controlSurface = [
  "w-full min-w-0 rounded-md border border-input bg-surface text-surface-foreground shadow-xs backdrop-surface",
  "transition-[border-color,outline-color] duration-150 motion-reduce:transition-none",
  "outline-none focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-ring",
  "aria-invalid:border-destructive aria-invalid:focus-visible:outline-destructive",
  "disabled:cursor-not-allowed disabled:opacity-50",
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
