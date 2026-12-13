import type { AsChildProps } from "@tibeb/core";
import { cn } from "@tibeb/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";

export const headingVariants = cva("font-heading text-foreground text-balance", {
  variants: {
    size: {
      xs: "text-base leading-snug",
      sm: "text-lg leading-snug",
      md: "text-xl leading-tight",
      lg: "text-2xl leading-tight",
      xl: "text-3xl leading-tight",
      "2xl": "text-3xl leading-tight sm:text-4xl",
      "3xl": "text-4xl leading-none sm:text-5xl",
    },
  },
  defaultVariants: { size: "lg" },
});

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type HeadingSize = NonNullable<VariantProps<typeof headingVariants>["size"]>;

const defaultSizes: Record<HeadingLevel, HeadingSize> = {
  1: "2xl",
  2: "xl",
  3: "lg",
  4: "md",
  5: "sm",
  6: "xs",
};

export interface HeadingProps extends ComponentProps<"h2">, AsChildProps {
  /** The document outline level: renders `<h1>` … `<h6>`. Defaults to 2. */
  level?: HeadingLevel;
  /** Visual size, independent of `level`. Defaults to a size that matches the level. */
  size?: HeadingSize;
}

/**
 * A section heading in the theme's heading font. Choose `level` for the document structure and
 * `size` for the look, so the outline stays correct whatever the design needs.
 */
export function Heading({ level = 2, size, asChild = false, className, ...props }: HeadingProps) {
  const Comp = asChild ? Slot.Root : (`h${level}` as const);
  return (
    <Comp
      data-slot="heading"
      className={cn(headingVariants({ size: size ?? defaultSizes[level] }), className)}
      {...props}
    />
  );
}

export const textVariants = cva("", {
  variants: {
    size: {
      xs: "text-xs",
      sm: "text-sm",
      md: "text-base",
      lg: "text-lg",
    },
    tone: {
      default: "text-foreground",
      muted: "text-muted-foreground",
      destructive: "text-destructive",
      inherit: "",
    },
    weight: {
      normal: "font-normal",
      medium: "font-medium",
      semibold: "font-semibold",
    },
  },
  defaultVariants: { size: "md", tone: "default" },
});

export interface TextProps
  extends ComponentProps<"p">, VariantProps<typeof textVariants>, AsChildProps {}

/**
 * Body text in a `<p>`. Use `asChild` to apply the same styles to a `<span>`, `<label>` or
 * another element. `muted` is for secondary text and still meets AA contrast.
 */
export function Text({ size, tone, weight, asChild = false, className, ...props }: TextProps) {
  const Comp = asChild ? Slot.Root : "p";
  return (
    <Comp
      data-slot="text"
      className={cn(textVariants({ size, tone, weight }), className)}
      {...props}
    />
  );
}
