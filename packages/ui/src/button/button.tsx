"use client";

import type { AsChildProps } from "@tibeb-ui/core";
import { useSound, type SoundName } from "@tibeb-ui/sound";
import { cn } from "@tibeb-ui/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type { ComponentProps, MouseEvent, ReactNode } from "react";
import { Spinner } from "../spinner/spinner.js";

export const buttonVariants = cva(
  [
    "group/button relative inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap select-none",
    "transition-[color,background-color,border-color,box-shadow,opacity,translate] duration-150 motion-reduce:transition-none",
    // A crisp offset ring in the theme ring color, which every preset checks for 3:1 contrast.
    "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
    // A one-pixel press, except on buttons that open a menu (the menu would jump).
    "active:not-aria-[haspopup]:not-disabled:translate-y-px motion-reduce:active:translate-y-0",
    "disabled:pointer-events-none disabled:opacity-50 data-disabled:pointer-events-none data-disabled:opacity-50",
    "data-loading:cursor-wait",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ],
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-foreground shadow-xs hover:bg-primary-hover",
        /** A quiet fill for the second action next to a primary one. */
        secondary:
          "bg-secondary-soft text-secondary-emphasis hover:bg-secondary-soft-hover aria-expanded:bg-secondary-soft-hover",
        accent: "bg-accent text-accent-foreground shadow-xs hover:bg-accent-hover",
        outline:
          "border-border bg-surface text-surface-foreground shadow-xs backdrop-surface hover:bg-muted hover:text-foreground aria-expanded:bg-muted",
        soft: "bg-primary-soft text-primary-emphasis hover:bg-primary-soft-hover aria-expanded:bg-primary-soft-hover",
        ghost: "text-foreground hover:bg-muted aria-expanded:bg-muted",
        /**
         * For actions on a primary-colored panel. The hover adds a shadow instead of a fill,
         * so the pair keeps the contrast the theme guarantees.
         */
        inverse:
          "bg-primary-foreground text-primary shadow-xs hover:shadow-md hover:ring-2 hover:ring-primary-foreground/40",
        link: "text-primary underline-offset-4 hover:underline",
        destructive:
          "bg-destructive text-destructive-foreground shadow-xs hover:bg-destructive-hover",
      },
      size: {
        xs: "h-6 gap-1 rounded-md px-2 text-xs [&_svg:not([class*='size-'])]:size-3",
        sm: "h-control-sm gap-1.5 px-3 has-[>svg:first-child]:ps-2.5 has-[>svg:last-child]:pe-2.5",
        md: "h-control-md px-4 has-[>svg:first-child]:ps-3 has-[>svg:last-child]:pe-3",
        lg: "h-control-lg px-6 has-[>svg:first-child]:ps-4 has-[>svg:last-child]:pe-4",
        "icon-xs": "size-6 rounded-md [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-control-sm",
        icon: "size-control-md",
        "icon-lg": "size-control-lg",
      },
      fullWidth: {
        true: "w-full",
      },
    },
    compoundVariants: [{ variant: "link", className: "h-auto px-0" }],
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export type ButtonVariant = NonNullable<VariantProps<typeof buttonVariants>["variant"]>;
export type ButtonSize = NonNullable<VariantProps<typeof buttonVariants>["size"]>;

export interface ButtonProps
  extends ComponentProps<"button">, VariantProps<typeof buttonVariants>, AsChildProps {
  /**
   * Show a spinner and ignore activation while an action is in progress. The button stays
   * focusable so keyboard users keep their place, and `aria-busy` is set.
   */
  loading?: boolean;
  /** Replaces the label while `loading`. Defaults to the normal label. Ignored with `asChild`. */
  loadingText?: ReactNode;
  /** Icon rendered before the label. Replaced by the spinner while loading. */
  startIcon?: ReactNode;
  /** Icon rendered after the label. Hidden while loading. */
  endIcon?: ReactNode;
  /**
   * Sound played when pressed, inside a SoundProvider. Defaults to a soft "tap", except for
   * buttons that open a menu or dialog (the overlay has its own sound) and submit buttons (the
   * form's outcome does). Pass `false` for silence.
   */
  sound?: SoundName | false;
}

/**
 * Triggers an action. Renders a native `<button type="button">` by default; pass `asChild`
 * to style a link or another element as a button.
 *
 * Icon-only buttons (`size="icon"`) need an `aria-label`.
 */
export function Button({
  className,
  variant,
  size,
  fullWidth,
  asChild = false,
  loading = false,
  loadingText,
  startIcon,
  endIcon,
  disabled = false,
  type,
  onClick,
  sound,
  children,
  ...props
}: ButtonProps) {
  const classes = cn(buttonVariants({ variant, size, fullWidth }), className);
  const blocked = disabled || loading;
  const { play } = useSound();
  const opensOverlay = Boolean(props["aria-haspopup"]) || props["aria-expanded"] !== undefined;
  const pressSound = sound ?? (opensOverlay || type === "submit" ? false : "tap");

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (blocked) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
    if (pressSound && !event.defaultPrevented) play(pressSound);
  };

  const leading = loading ? <Spinner decorative size="sm" /> : startIcon;
  const trailing = loading ? null : endIcon;
  const label = loading && loadingText !== undefined ? loadingText : children;

  if (asChild) {
    // The child (for example a link) cannot be natively disabled, so mark it and take it out
    // of the tab order instead.
    return (
      <Slot.Root
        data-slot="button"
        data-variant={variant ?? "primary"}
        data-size={size ?? "md"}
        data-disabled={disabled ? "" : undefined}
        data-loading={loading ? "" : undefined}
        aria-disabled={blocked || undefined}
        aria-busy={loading || undefined}
        tabIndex={blocked ? -1 : undefined}
        className={classes}
        onClick={handleClick}
        {...props}
      >
        {leading}
        {/* The slotted child must stay a single element, so loadingText does not apply here. */}
        <Slot.Slottable>{children}</Slot.Slottable>
        {trailing}
      </Slot.Root>
    );
  }

  return (
    <button
      data-slot="button"
      data-variant={variant ?? "primary"}
      data-size={size ?? "md"}
      data-loading={loading ? "" : undefined}
      type={type ?? "button"}
      disabled={disabled}
      aria-disabled={loading || undefined}
      aria-busy={loading || undefined}
      className={classes}
      onClick={handleClick}
      {...props}
    >
      {leading}
      {label}
      {trailing}
    </button>
  );
}
