"use client";

import { useSound } from "@tibeb-ui/sound";
import { cn } from "@tibeb-ui/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { Toggle as TogglePrimitive } from "radix-ui";
import { Children, isValidElement, type ComponentProps, type ReactNode } from "react";

export const toggleVariants = cva(
  [
    "inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-transparent text-sm font-medium whitespace-nowrap select-none",
    "transition-[color,background-color,border-color,box-shadow] duration-150 motion-reduce:transition-none",
    // outline-solid restores the style that outline-none clears, so the ring actually draws.
    "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
    "disabled:pointer-events-none disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
    // Pressed: a deeper tint than the hover fill, so hovering never looks like pressing. Styled
    // from ARIA rather than data-state, which a TooltipTrigger with asChild overwrites;
    // aria-checked covers items of a single ToggleGroup.
    "aria-pressed:bg-secondary-soft-hover aria-pressed:text-foreground aria-checked:bg-secondary-soft-hover aria-checked:text-foreground",
    // Windows High Contrast drops fills, so the pressed state also gets an outline.
    "forced-colors:aria-pressed:outline-2 forced-colors:aria-pressed:outline-solid forced-colors:aria-pressed:-outline-offset-2 forced-colors:aria-pressed:outline-[Highlight]",
    "forced-colors:aria-checked:outline-2 forced-colors:aria-checked:outline-solid forced-colors:aria-checked:-outline-offset-2 forced-colors:aria-checked:outline-[Highlight]",
    // Icon-only toggles drop the side padding; the minimum width keeps them square.
    "data-icon-only:px-0",
  ],
  {
    variants: {
      variant: {
        default: "bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground",
        outline:
          "border-border bg-surface text-surface-foreground shadow-xs backdrop-surface hover:bg-muted hover:text-foreground aria-pressed:shadow-none aria-checked:shadow-none",
      },
      size: {
        sm: "h-control-sm min-w-control-sm gap-1.5 px-2.5",
        md: "h-control-md min-w-control-md px-3",
        lg: "h-control-lg min-w-control-lg px-4",
      },
    },
    defaultVariants: { variant: "default", size: "md" },
  },
);

export type ToggleVariant = NonNullable<VariantProps<typeof toggleVariants>["variant"]>;
export type ToggleSize = NonNullable<VariantProps<typeof toggleVariants>["size"]>;

/**
 * True when the content is a single icon with no text beside it (`<Bold />`), which makes a
 * toggle square. Text, several children or a plain element such as `<span>` are not.
 */
export function isIconOnly(children: ReactNode): boolean {
  const items = Children.toArray(children);
  if (items.length !== 1) return false;
  const [only] = items;
  return isValidElement(only) && (typeof only.type !== "string" || only.type === "svg");
}

export interface ToggleProps
  extends ComponentProps<typeof TogglePrimitive.Root>, VariantProps<typeof toggleVariants> {}

/**
 * A button that stays on or off, such as Bold in a text editor or a "Save" bookmark. It is a
 * native `<button>` with `aria-pressed`: Tab focuses it and Space or Enter flips it, and screen
 * readers announce "pressed" or "not pressed".
 *
 * Let the pressed state carry the meaning. If the text changes with it, keep it naming the
 * same thing (Save → Saved), never the opposite (Mute → Unmute), because "pressed" is announced
 * too. An icon-only toggle needs an `aria-label` and renders square.
 *
 * @example
 * <Toggle aria-label="Bold" pressed={bold} onPressedChange={setBold}>
 *   <Bold aria-hidden="true" />
 * </Toggle>
 */
export function Toggle({
  className,
  variant,
  size,
  onPressedChange,
  children,
  ...props
}: ToggleProps) {
  const { play } = useSound();
  return (
    <TogglePrimitive.Root
      data-slot="toggle"
      data-variant={variant ?? "default"}
      data-size={size ?? "md"}
      data-icon-only={isIconOnly(children) ? "" : undefined}
      className={cn(toggleVariants({ variant, size }), className)}
      onPressedChange={(pressed) => {
        play("select");
        onPressedChange?.(pressed);
      }}
      {...props}
    >
      {children}
    </TogglePrimitive.Root>
  );
}
