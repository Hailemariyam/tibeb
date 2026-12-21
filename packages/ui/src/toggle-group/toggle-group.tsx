"use client";

import { useSound } from "@tibeb-ui/sound";
import { cn } from "@tibeb-ui/utils";
import type { VariantProps } from "class-variance-authority";
import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui";
import { createContext, use, type ComponentProps, type CSSProperties } from "react";
import {
  isIconOnly,
  toggleVariants,
  type ToggleSize,
  type ToggleVariant,
} from "../toggle/toggle.js";

interface ToggleGroupContextValue {
  variant: ToggleVariant;
  size: ToggleSize;
  attached: boolean;
  orientation: "horizontal" | "vertical";
}

const ToggleGroupContext = createContext<ToggleGroupContextValue>({
  variant: "default",
  size: "md",
  attached: true,
  orientation: "horizontal",
});

export type ToggleGroupProps = ComponentProps<typeof ToggleGroupPrimitive.Root> &
  VariantProps<typeof toggleVariants> & {
    /**
     * Space between items, in Tailwind spacing steps (1 = 0.25rem). 0, the default, joins the
     * items into one bar with shared borders; a positive number separates them.
     */
    spacing?: number;
  };

/**
 * A set of toggle buttons that share a style: one choice (`type="single"`, such as text
 * alignment) or any number of independent switches (`type="multiple"`, such as bold, italic,
 * underline). Tab enters the group, arrow keys move between items (following the reading
 * direction and `orientation`), and Space or Enter presses the focused item.
 *
 * Single groups are announced as radio groups and can be cleared by pressing the chosen item
 * again; ignore an empty value in `onValueChange` when one item must stay chosen. Multiple
 * groups are announced as toolbars of pressed or not pressed buttons. Name the group with
 * `aria-label`.
 *
 * @example
 * <ToggleGroup type="single" aria-label="Text alignment" value={align} onValueChange={(next) => next && setAlign(next)}>
 *   <ToggleGroupItem value="start" aria-label="Align start"><AlignLeft aria-hidden="true" /></ToggleGroupItem>
 *   <ToggleGroupItem value="center" aria-label="Align center"><AlignCenter aria-hidden="true" /></ToggleGroupItem>
 * </ToggleGroup>
 */
export function ToggleGroup({
  className,
  variant,
  size,
  spacing = 0,
  orientation = "horizontal",
  style,
  children,
  ...props
}: ToggleGroupProps) {
  const attached = spacing === 0;
  const gapStyle: CSSProperties | undefined = attached
    ? style
    : { gap: `calc(var(--spacing) * ${spacing})`, ...style };
  return (
    <ToggleGroupPrimitive.Root
      data-slot="toggle-group"
      data-variant={variant ?? "default"}
      data-size={size ?? "md"}
      data-spacing={spacing}
      data-orientation={orientation}
      orientation={orientation}
      className={cn(
        "flex w-fit items-center",
        orientation === "vertical" && "flex-col items-stretch",
        attached && variant === "outline" && "rounded-lg shadow-xs",
        className,
      )}
      style={gapStyle}
      {...props}
    >
      <ToggleGroupContext
        value={{
          variant: variant ?? "default",
          size: size ?? "md",
          attached,
          orientation,
        }}
      >
        {children}
      </ToggleGroupContext>
    </ToggleGroupPrimitive.Root>
  );
}

export type ToggleGroupItemProps = ComponentProps<typeof ToggleGroupPrimitive.Item> &
  VariantProps<typeof toggleVariants>;

/**
 * One toggle in a `ToggleGroup`. Takes the group's `variant` and `size` unless given its own.
 * Announced as a radio in a single group and as a pressed or not pressed button in a multiple
 * group. An icon-only item needs an `aria-label` and renders square.
 *
 * @example
 * <ToggleGroupItem value="italic" aria-label="Italic">
 *   <Italic aria-hidden="true" />
 * </ToggleGroupItem>
 */
export function ToggleGroupItem({
  className,
  variant: variantProp,
  size: sizeProp,
  onClick,
  children,
  ...props
}: ToggleGroupItemProps) {
  const { play } = useSound();
  const group = use(ToggleGroupContext);
  const variant = variantProp ?? group.variant;
  const size = sizeProp ?? group.size;
  const horizontal = group.orientation === "horizontal";
  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      data-variant={variant}
      data-size={size}
      data-icon-only={isIconOnly(children) ? "" : undefined}
      className={cn(
        toggleVariants({ variant, size }),
        group.attached && [
          // One bar: square inner corners, the focused item's ring above its neighbours.
          "rounded-none focus-visible:relative focus-visible:z-10",
          horizontal
            ? "first:rounded-s-lg last:rounded-e-lg"
            : "first:rounded-t-lg last:rounded-b-lg",
          // Neighbouring borders overlap so the bar keeps single hairlines between items; the
          // group carries the shadow.
          variant === "outline" && [
            "shadow-none",
            horizontal ? "not-first:-ms-px" : "not-first:-mt-px",
          ],
        ],
        className,
      )}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) play("select");
      }}
      {...props}
    >
      {children}
    </ToggleGroupPrimitive.Item>
  );
}
