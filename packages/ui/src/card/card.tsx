import { cn } from "@tibeb-ui/utils";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

export const cardVariants = cva("flex flex-col gap-card rounded-xl py-card", {
  variants: {
    variant: {
      elevated: "border bg-surface text-surface-foreground shadow-sm backdrop-surface",
      outline: "border bg-surface text-surface-foreground backdrop-surface",
      filled: "bg-muted text-foreground",
    },
  },
  defaultVariants: { variant: "elevated" },
});

export type CardVariant = NonNullable<VariantProps<typeof cardVariants>["variant"]>;

export interface CardProps extends ComponentProps<"div">, VariantProps<typeof cardVariants> {}

/** A container that groups related content and actions. Compose it with the Card parts. */
export function Card({ className, variant, ...props }: CardProps) {
  return <div data-slot="card" className={cn(cardVariants({ variant }), className)} {...props} />;
}

/** Title, description and an optional `CardAction` aligned to the end. */
export function CardHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "grid auto-rows-min items-start gap-1.5 px-card has-data-[slot=card-action]:grid-cols-[1fr_auto]",
        className,
      )}
      {...props}
    />
  );
}

export type CardTitleElement = "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "div";

export interface CardTitleProps extends ComponentProps<"h3"> {
  /** The element to render. Choose the heading level that fits the page outline. Defaults to `h3`. */
  as?: CardTitleElement;
}

export function CardTitle({ as: Comp = "h3", className, ...props }: CardTitleProps) {
  return (
    <Comp
      data-slot="card-title"
      className={cn(
        "font-heading text-base leading-snug [font-weight:var(--tb-heading-weight)] tracking-[var(--tb-heading-tracking)]",
        className,
      )}
      {...props}
    />
  );
}

export function CardDescription({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="card-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

/** An action (for example a button or menu) placed at the end of the header. */
export function CardAction({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn("col-start-2 row-span-2 row-start-1 self-start justify-self-end", className)}
      {...props}
    />
  );
}

export function CardContent({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="card-content" className={cn("px-card", className)} {...props} />;
}

export function CardFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn("flex items-center gap-2 px-card", className)}
      {...props}
    />
  );
}
