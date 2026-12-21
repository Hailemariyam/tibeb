import type { AsChildProps } from "@tibeb-ui/core";
import { cn } from "@tibeb-ui/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";

export const badgeVariants = cva(
  [
    "inline-flex w-fit shrink-0 items-center justify-center gap-1 rounded-full border font-medium whitespace-nowrap",
    "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3",
  ],
  {
    variants: {
      tone: {
        neutral: "",
        primary: "",
        secondary: "",
        accent: "",
        success: "",
        warning: "",
        destructive: "",
        info: "",
      },
      appearance: {
        solid: "border-transparent",
        soft: "border-transparent",
        outline: "bg-transparent",
      },
      size: {
        sm: "h-5 px-2 text-xs",
        md: "h-6 px-2.5 text-xs",
        lg: "h-7 px-3 text-sm",
      },
    },
    // Classes are spelled out in full so Tailwind can detect them.
    compoundVariants: [
      { tone: "neutral", appearance: "solid", className: "bg-foreground text-background" },
      { tone: "neutral", appearance: "soft", className: "bg-muted text-foreground" },
      { tone: "neutral", appearance: "outline", className: "border-border text-foreground" },
      { tone: "primary", appearance: "solid", className: "bg-primary text-primary-foreground" },
      { tone: "primary", appearance: "soft", className: "bg-primary-soft text-primary-emphasis" },
      {
        tone: "primary",
        appearance: "outline",
        className: "border-primary/40 text-primary-emphasis",
      },
      {
        tone: "secondary",
        appearance: "solid",
        className: "bg-secondary text-secondary-foreground",
      },
      {
        tone: "secondary",
        appearance: "soft",
        className: "bg-secondary-soft text-secondary-emphasis",
      },
      {
        tone: "secondary",
        appearance: "outline",
        className: "border-secondary/40 text-secondary-emphasis",
      },
      { tone: "accent", appearance: "solid", className: "bg-accent text-accent-foreground" },
      { tone: "accent", appearance: "soft", className: "bg-accent-soft text-accent-emphasis" },
      { tone: "accent", appearance: "outline", className: "border-accent/40 text-accent-emphasis" },
      { tone: "success", appearance: "solid", className: "bg-success text-success-foreground" },
      { tone: "success", appearance: "soft", className: "bg-success-soft text-success-emphasis" },
      {
        tone: "success",
        appearance: "outline",
        className: "border-success/40 text-success-emphasis",
      },
      { tone: "warning", appearance: "solid", className: "bg-warning text-warning-foreground" },
      { tone: "warning", appearance: "soft", className: "bg-warning-soft text-warning-emphasis" },
      {
        tone: "warning",
        appearance: "outline",
        className: "border-warning/40 text-warning-emphasis",
      },
      {
        tone: "destructive",
        appearance: "solid",
        className: "bg-destructive text-destructive-foreground",
      },
      {
        tone: "destructive",
        appearance: "soft",
        className: "bg-destructive-soft text-destructive-emphasis",
      },
      {
        tone: "destructive",
        appearance: "outline",
        className: "border-destructive/40 text-destructive-emphasis",
      },
      { tone: "info", appearance: "solid", className: "bg-info text-info-foreground" },
      { tone: "info", appearance: "soft", className: "bg-info-soft text-info-emphasis" },
      { tone: "info", appearance: "outline", className: "border-info/40 text-info-emphasis" },
    ],
    defaultVariants: { tone: "neutral", appearance: "soft", size: "md" },
  },
);

export type BadgeTone = NonNullable<VariantProps<typeof badgeVariants>["tone"]>;
export type BadgeAppearance = NonNullable<VariantProps<typeof badgeVariants>["appearance"]>;

export interface BadgeProps
  extends ComponentProps<"span">, VariantProps<typeof badgeVariants>, AsChildProps {}

/**
 * A short status label or count. Color reinforces meaning but never carries it alone:
 * always include text that states the status.
 */
export function Badge({
  className,
  tone,
  appearance,
  size,
  asChild = false,
  ...props
}: BadgeProps) {
  const Comp = asChild ? Slot.Root : "span";
  return (
    <Comp
      data-slot="badge"
      className={cn(badgeVariants({ tone, appearance, size }), className)}
      {...props}
    />
  );
}
