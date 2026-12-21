"use client";

import { useSound } from "@tibeb-ui/sound";
import { cn } from "@tibeb-ui/utils";
import { Collapsible as CollapsiblePrimitive } from "radix-ui";
import type { ComponentProps } from "react";

/**
 * A single section that shows and hides with one trigger, such as "Show 3 more" or an order's
 * line items. The trigger is a button announced as expanded or collapsed, and it controls the
 * content by id. Use `open` and `onOpenChange` to control it, or `defaultOpen` to start open.
 * For a set of sections with headings, use `Accordion`.
 *
 * @example
 * <Collapsible>
 *   <CollapsibleTrigger asChild>
 *     <Button variant="ghost" size="sm">Show 3 more</Button>
 *   </CollapsibleTrigger>
 *   <CollapsibleContent>…</CollapsibleContent>
 * </Collapsible>
 */
export function Collapsible(props: ComponentProps<typeof CollapsiblePrimitive.Root>) {
  return <CollapsiblePrimitive.Root data-slot="collapsible" {...props} />;
}

/**
 * Toggles the `Collapsible`. It has no styles of its own: pass `asChild` to use a `Button` or
 * any other element, which then receives `aria-expanded`, `aria-controls` and `data-state`
 * (`open` or `closed`) for styling, such as turning a chevron.
 *
 * @example
 * <CollapsibleTrigger asChild>
 *   <Button variant="outline" size="icon-sm" aria-label="Order details">
 *     <ChevronDown />
 *   </Button>
 * </CollapsibleTrigger>
 */
export function CollapsibleTrigger({
  onClick,
  ...props
}: ComponentProps<typeof CollapsiblePrimitive.Trigger>) {
  const { play } = useSound();
  return (
    <CollapsiblePrimitive.Trigger
      data-slot="collapsible-trigger"
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) play("tap");
      }}
    />
  );
}

/**
 * The content the trigger shows and hides. It opens to its measured height with a short
 * animation (none under reduced motion) and clips its children, so put padding on a child
 * rather than on the content itself, and give focus rings a little room from the edges.
 *
 * @example
 * <CollapsibleContent>
 *   <ul className="grid gap-2 pt-2">…</ul>
 * </CollapsibleContent>
 */
export function CollapsibleContent({
  className,
  ...props
}: ComponentProps<typeof CollapsiblePrimitive.Content>) {
  return (
    <CollapsiblePrimitive.Content
      data-slot="collapsible-content"
      className={cn(
        "overflow-hidden",
        "data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down motion-reduce:animate-none",
        className,
      )}
      {...props}
    />
  );
}
