import type { AsChildProps } from "@tibeb-ui/core";
import { cn } from "@tibeb-ui/utils";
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

export const proseVariants = cva(
  [
    "max-w-[70ch] text-foreground text-pretty",
    "[&>*+*]:mt-5 [&>:first-child]:mt-0",
    "[&_h2]:mt-12 [&_h2]:scroll-mt-24 [&_h2]:outline-none [&_h3]:outline-none [&_h2]:font-heading [&_h2]:text-2xl [&_h2]:leading-tight [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-balance",
    "[&_h3]:mt-8 [&_h3]:scroll-mt-24 [&_h3]:font-heading [&_h3]:text-xl [&_h3]:leading-snug [&_h3]:font-semibold [&_h3]:text-balance",
    "[&_h4]:mt-6 [&_h4]:scroll-mt-24 [&_h4]:font-semibold",
    "[&_a]:rounded-xs [&_a]:font-medium [&_a]:text-primary-emphasis [&_a]:underline [&_a]:decoration-primary/40 [&_a]:underline-offset-4 [&_a:hover]:decoration-primary [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-2 [&_a:focus-visible]:outline-ring",
    "[&_strong]:font-semibold [&_strong]:text-foreground",
    "[&_ul]:list-disc [&_ul]:ps-6 [&_ol]:list-decimal [&_ol]:ps-6 [&_li]:mt-2 [&_li]:ps-1 [&_li::marker]:text-muted-foreground",
    "[&_blockquote]:border-s-4 [&_blockquote]:border-primary/40 [&_blockquote]:ps-5 [&_blockquote]:font-heading [&_blockquote]:text-lg [&_blockquote]:text-pretty",
    "[&_code]:rounded-sm [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.875em]",
    "[&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:border [&_pre]:bg-muted [&_pre]:p-4 [&_pre]:text-sm [&_pre]:leading-relaxed [&_pre_code]:bg-transparent [&_pre_code]:p-0",
    "[&_img]:rounded-lg [&_figure]:my-8 [&_figcaption]:mt-2 [&_figcaption]:text-sm [&_figcaption]:text-muted-foreground",
    "[&_hr]:my-10 [&_hr]:border-border",
    "[&_table]:w-full [&_table]:border-collapse [&_table]:text-sm [&_th]:border-b [&_th]:px-3 [&_th]:py-2 [&_th]:text-start [&_th]:font-semibold [&_td]:border-b [&_td]:px-3 [&_td]:py-2",
  ],
  {
    variants: {
      size: {
        sm: "text-sm leading-6",
        md: "text-base leading-7",
        lg: "text-lg leading-8",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export interface ProseProps extends ComponentProps<"div">, VariantProps<typeof proseVariants> {}

/**
 * Styles long-form content you don't write element by element: an article body from a CMS,
 * Markdown output or a legal text. Headings get a scroll margin, so in-page links leave room
 * for a sticky header. Lines stay under 70 characters.
 */
export function Prose({ size, className, ...props }: ProseProps) {
  return <div data-slot="prose" className={cn(proseVariants({ size }), className)} {...props} />;
}
