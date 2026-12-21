"use client";

import type { AsChildProps } from "@tibeb-ui/core";
import { cn } from "@tibeb-ui/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { createContext, use, type ComponentProps } from "react";
import { Separator, type SeparatorProps } from "../separator/separator.js";

const OrientationContext = createContext<"horizontal" | "vertical">("horizontal");

/*
 * Children join into one bar: inner corners are squared and each child overlaps the previous
 * one by a pixel, so neighbouring borders collapse into one hairline while every child keeps
 * its full border (a focused or invalid child shows all four sides when raised).
 *
 * The joining rules skip groups that contain nested groups (those get a gap instead), the
 * separator and the child after it, and the hidden native <select> a Radix Select renders
 * inside forms, so the Select trigger before it keeps its outer corners.
 */
export const buttonGroupVariants = cva(
  [
    "flex w-fit items-stretch",
    // The focused (or invalid) child draws its ring and border above its neighbours.
    "[&>*:focus-visible]:relative [&>*:focus-visible]:z-10 [&>*:has(:focus-visible)]:relative [&>*:has(:focus-visible)]:z-10",
    "[&>[aria-invalid=true]]:relative [&>[aria-invalid=true]]:z-[5]",
    // Nested groups sit side by side with a gap.
    "has-[>[data-slot=button-group]]:gap-2",
    // Beside a field, outline buttons and text take the field's stronger border, so the bar
    // reads as one control.
    "[&:has(>input,>[data-slot=select-trigger],>[data-slot=input-group])>:is([data-variant=outline],[data-slot=button-group-text])]:border-input",
  ],
  {
    variants: {
      orientation: {
        horizontal: [
          "[&:not(:has(>[data-slot=button-group]))>*:not(:first-child)]:rounded-s-none",
          "[&:not(:has(>[data-slot=button-group]))>*:not(:last-child,:has(+select[aria-hidden=true]:last-child))]:rounded-e-none",
          "[&:not(:has(>[data-slot=button-group]))>*:not(:first-child,[data-slot=button-group-separator],[data-slot=button-group-separator]+*)]:-ms-px",
        ],
        vertical: [
          "flex-col",
          "[&:not(:has(>[data-slot=button-group]))>*:not(:first-child)]:rounded-t-none",
          "[&:not(:has(>[data-slot=button-group]))>*:not(:last-child,:has(+select[aria-hidden=true]:last-child))]:rounded-b-none",
          "[&:not(:has(>[data-slot=button-group]))>*:not(:first-child,[data-slot=button-group-separator],[data-slot=button-group-separator]+*)]:-mt-px",
        ],
      },
    },
    defaultVariants: { orientation: "horizontal" },
  },
);

export interface ButtonGroupProps
  extends ComponentProps<"div">, VariantProps<typeof buttonGroupVariants> {}

/**
 * Joins related controls into one bar: buttons, icon buttons, menu triggers, a Select trigger
 * or an Input with its action. Corners between children are squared and doubled borders
 * collapse. Nest groups to make clusters with a gap between them.
 *
 * Renders `role="group"`; name it with `aria-label` ("Message actions") so screen readers
 * announce the cluster. Each child keeps its own Tab stop. For a set of on/off buttons use a
 * `ToggleGroup`, which also gives arrow-key navigation.
 *
 * @example
 * <ButtonGroup aria-label="Message actions">
 *   <Button variant="outline">Archive</Button>
 *   <Button variant="outline">Report</Button>
 * </ButtonGroup>
 */
export function ButtonGroup({ className, orientation, ...props }: ButtonGroupProps) {
  const resolved = orientation ?? "horizontal";
  return (
    <OrientationContext value={resolved}>
      <div
        role="group"
        data-slot="button-group"
        data-orientation={resolved}
        className={cn(buttonGroupVariants({ orientation: resolved }), className)}
        {...props}
      />
    </OrientationContext>
  );
}

export interface ButtonGroupTextProps extends ComponentProps<"div">, AsChildProps {}

/**
 * Static text joined to the bar, such as a "https://" prefix, a unit or a count. Use `asChild`
 * with a `Label` to name the input beside it.
 *
 * @example
 * <ButtonGroup>
 *   <ButtonGroupText asChild><Label htmlFor="site">https://</Label></ButtonGroupText>
 *   <Input id="site" />
 * </ButtonGroup>
 */
export function ButtonGroupText({ className, asChild = false, ...props }: ButtonGroupTextProps) {
  const Component = asChild ? Slot.Root : "div";
  return (
    <Component
      data-slot="button-group-text"
      className={cn(
        "flex items-center gap-2 rounded-lg border border-border bg-muted px-3 text-sm font-medium whitespace-nowrap text-muted-foreground shadow-xs",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  );
}

/**
 * A thin line between filled buttons (primary, secondary), which have no border to show where
 * one ends. Outline buttons don't need it. Runs across the group: vertical in a horizontal
 * group, horizontal in a vertical one. Decorative, so screen readers skip it.
 *
 * @example
 * <ButtonGroup aria-label="Publish">
 *   <Button variant="secondary">Publish</Button>
 *   <ButtonGroupSeparator />
 *   <IconButton label="More publish options" variant="secondary"><ChevronDown /></IconButton>
 * </ButtonGroup>
 */
export function ButtonGroupSeparator({ className, orientation, ...props }: SeparatorProps) {
  const group = use(OrientationContext);
  return (
    <Separator
      data-slot="button-group-separator"
      orientation={orientation ?? (group === "horizontal" ? "vertical" : "horizontal")}
      className={cn(
        "relative self-stretch bg-foreground/15 data-[orientation=horizontal]:w-auto",
        className,
      )}
      {...props}
    />
  );
}
