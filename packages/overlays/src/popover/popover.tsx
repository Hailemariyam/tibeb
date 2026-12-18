"use client";

import {
  type OverlayStateOptions,
  popoverSurface,
  useOverlayState,
  usePortalContainer,
} from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { Popover as PopoverPrimitive } from "radix-ui";
import type { ComponentProps } from "react";

/**
 * Non-modal floating content anchored to a trigger, such as filters, a date picker or a short
 * form. Controlled with `open` + `onOpenChange`, or uncontrolled.
 */
export interface PopoverProps
  extends
    ComponentProps<typeof PopoverPrimitive.Root>,
    Pick<OverlayStateOptions, "openSound" | "closeSound"> {}

export function Popover({
  open,
  defaultOpen,
  onOpenChange,
  openSound,
  closeSound,
  ...props
}: PopoverProps) {
  const [state, setState] = useOverlayState({
    open,
    defaultOpen,
    onOpenChange,
    openSound,
    closeSound,
  });
  return (
    <PopoverPrimitive.Root data-slot="popover" open={state} onOpenChange={setState} {...props} />
  );
}

/** Opens the popover. Use `asChild` with a `Button`. */
export function PopoverTrigger(props: ComponentProps<typeof PopoverPrimitive.Trigger>) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />;
}

/** Positions the popover against an element other than the trigger. */
export function PopoverAnchor(props: ComponentProps<typeof PopoverPrimitive.Anchor>) {
  return <PopoverPrimitive.Anchor data-slot="popover-anchor" {...props} />;
}

export function PopoverClose(props: ComponentProps<typeof PopoverPrimitive.Close>) {
  return <PopoverPrimitive.Close data-slot="popover-close" {...props} />;
}

export interface PopoverContentProps extends ComponentProps<typeof PopoverPrimitive.Content> {
  /** Element to portal into. Defaults to `document.body`. */
  container?: ComponentProps<typeof PopoverPrimitive.Portal>["container"];
  /** Draw an arrow pointing at the trigger. */
  arrow?: boolean;
}

/**
 * The floating panel. It has the dialog role, so give it a name with `aria-label` or
 * `aria-labelledby` pointing at a heading inside it.
 */
export function PopoverContent({
  className,
  align = "center",
  sideOffset = 6,
  container,
  arrow = false,
  children,
  ...props
}: PopoverContentProps) {
  return (
    <PopoverPrimitive.Portal container={usePortalContainer(container)}>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        align={align}
        sideOffset={sideOffset}
        className={cn(
          popoverSurface,
          "w-72 max-w-[calc(100vw-2rem)] p-4 outline-none",
          "max-h-(--radix-popover-content-available-height) overflow-y-auto",
          "origin-(--radix-popover-content-transform-origin) data-[state=open]:animate-scale-in data-[state=closed]:animate-scale-out motion-reduce:animate-none",
          className,
        )}
        {...props}
      >
        {children}
        {arrow ? (
          <PopoverPrimitive.Arrow
            width={12}
            height={6}
            className="fill-surface stroke-border"
            data-slot="popover-arrow"
          />
        ) : null}
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  );
}
