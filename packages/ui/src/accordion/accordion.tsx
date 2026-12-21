"use client";

import { useSound } from "@tibeb-ui/sound";
import { cn } from "@tibeb-ui/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { ChevronDown } from "lucide-react";
import { Accordion as AccordionPrimitive } from "radix-ui";
import { createContext, use, type ComponentProps } from "react";

export const accordionVariants = cva("w-full", {
  variants: {
    variant: {
      /** A divided list: items separated by a hairline. */
      default: "",
      /** Each item is its own bordered surface, with a gap between items. */
      contained: "flex flex-col gap-2",
    },
  },
  defaultVariants: { variant: "default" },
});

export const accordionItemVariants = cva("", {
  variants: {
    variant: {
      default: "border-b last:border-b-0",
      contained: [
        "rounded-lg border bg-surface text-surface-foreground shadow-xs backdrop-surface",
        "transition-colors duration-150 motion-reduce:transition-none data-[state=open]:bg-muted/50",
      ],
    },
  },
  defaultVariants: { variant: "default" },
});

export type AccordionVariant = NonNullable<VariantProps<typeof accordionVariants>["variant"]>;
export type AccordionHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

interface AccordionContextValue {
  variant: AccordionVariant;
  headingLevel: AccordionHeadingLevel;
}

const AccordionContext = createContext<AccordionContextValue>({
  variant: "default",
  headingLevel: 3,
});

export type AccordionProps = ComponentProps<typeof AccordionPrimitive.Root> & {
  /** `default` divides items with a hairline; `contained` puts each item on its own surface. */
  variant?: AccordionVariant;
  /**
   * The heading level that wraps every trigger, so the questions fit the page outline.
   * Defaults to 3; a trigger's own `headingLevel` wins.
   */
  headingLevel?: AccordionHeadingLevel;
};

/**
 * A stack of headings that each show or hide a section of content, such as an FAQ or a
 * settings summary. Every trigger is a button inside a heading, announced as expanded or
 * collapsed. Tab moves between triggers, Enter or Space toggles one, and Arrow Up/Down,
 * Home and End move between triggers.
 *
 * `type="single"` keeps at most one item open (add `collapsible` to let it close);
 * `type="multiple"` lets any number stay open.
 *
 * @example
 * <Accordion type="single" collapsible defaultValue="delivery">
 *   <AccordionItem value="delivery">
 *     <AccordionTrigger>How long does delivery take?</AccordionTrigger>
 *     <AccordionContent>Same day in Addis Ababa for orders placed before 2 PM.</AccordionContent>
 *   </AccordionItem>
 * </Accordion>
 */
export function Accordion({
  variant = "default",
  headingLevel = 3,
  className,
  ...props
}: AccordionProps) {
  return (
    <AccordionContext value={{ variant, headingLevel }}>
      <AccordionPrimitive.Root
        data-slot="accordion"
        data-variant={variant}
        className={cn(accordionVariants({ variant }), className)}
        {...props}
      />
    </AccordionContext>
  );
}

/**
 * One section of an `Accordion`: a trigger and its content. `value` identifies it for
 * `value`, `defaultValue` and `onValueChange`; `disabled` keeps it from toggling.
 *
 * @example
 * <AccordionItem value="returns" disabled>…</AccordionItem>
 */
export function AccordionItem({
  className,
  ...props
}: ComponentProps<typeof AccordionPrimitive.Item>) {
  const { variant } = use(AccordionContext);
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      data-variant={variant}
      className={cn(accordionItemVariants({ variant }), className)}
      {...props}
    />
  );
}

export interface AccordionTriggerProps extends ComponentProps<typeof AccordionPrimitive.Trigger> {
  /** The heading level around this trigger. Defaults to the `Accordion`'s `headingLevel`. */
  headingLevel?: AccordionHeadingLevel;
}

/**
 * The full-width button that opens and closes its item, wrapped in a heading. It carries
 * `aria-expanded` and `aria-controls`, and a chevron at the end turns over when the item is
 * open. Keep the label a short phrase; put a leading icon first, as a direct child.
 *
 * @example
 * <AccordionTrigger headingLevel={4}>Which payment methods do you accept?</AccordionTrigger>
 */
export function AccordionTrigger({
  className,
  children,
  headingLevel,
  onClick,
  ...props
}: AccordionTriggerProps) {
  const context = use(AccordionContext);
  const { play } = useSound();
  const Heading = `h${headingLevel ?? context.headingLevel}` as const;

  return (
    <AccordionPrimitive.Header asChild>
      <Heading data-slot="accordion-header" className="flex">
        <AccordionPrimitive.Trigger
          data-slot="accordion-trigger"
          className={cn(
            "group/accordion-trigger flex flex-1 items-start gap-3 rounded-md text-start text-sm font-medium",
            "underline-offset-4 hover:underline",
            "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid",
            "disabled:pointer-events-none disabled:opacity-50",
            // Leading icons line up with the first line of the label.
            "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&>svg]:mt-0.5",
            context.variant === "contained" ? "px-4 py-3.5" : "py-4",
            className,
          )}
          {...props}
          onClick={(event) => {
            onClick?.(event);
            // An open item in a single, non-collapsible accordion cannot close: stay silent.
            const locked = event.currentTarget.getAttribute("aria-disabled") === "true";
            if (!event.defaultPrevented && !locked) {
              play("tap");
            }
          }}
        >
          {children}
          <ChevronDown
            aria-hidden="true"
            data-slot="accordion-chevron"
            className={cn(
              "ms-auto text-muted-foreground transition-transform duration-200 motion-reduce:transition-none",
              "group-data-[state=open]/accordion-trigger:rotate-180",
            )}
          />
        </AccordionPrimitive.Trigger>
      </Heading>
    </AccordionPrimitive.Header>
  );
}

/**
 * The section an `AccordionTrigger` shows and hides. It opens to its measured height with a
 * short animation (none under reduced motion). `className` styles the inner wrapper, which
 * holds the padding so the height animation stays smooth.
 *
 * @example
 * <AccordionContent>Unworn items can be returned within 14 days.</AccordionContent>
 */
export function AccordionContent({
  className,
  children,
  ...props
}: ComponentProps<typeof AccordionPrimitive.Content>) {
  const { variant } = use(AccordionContext);
  return (
    <AccordionPrimitive.Content
      data-slot="accordion-content"
      className={cn(
        "overflow-hidden text-sm text-muted-foreground",
        "data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down motion-reduce:animate-none",
      )}
      {...props}
    >
      <div
        data-slot="accordion-content-inner"
        className={cn(variant === "contained" ? "px-4 pb-4" : "pb-4", className)}
      >
        {children}
      </div>
    </AccordionPrimitive.Content>
  );
}
