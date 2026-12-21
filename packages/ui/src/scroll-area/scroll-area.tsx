"use client";

import { cn } from "@tibeb-ui/utils";
import { ScrollArea as ScrollAreaPrimitive } from "radix-ui";
import type { ComponentProps, Ref } from "react";

export type ScrollAreaOrientation = "vertical" | "horizontal" | "both";

export interface ScrollAreaProps extends ComponentProps<typeof ScrollAreaPrimitive.Root> {
  /** Which way the content scrolls, and so which scrollbars render. Defaults to "vertical". */
  orientation?: ScrollAreaOrientation;
  /**
   * Names the scrolling region for screen readers, such as "Release notes". The name goes on
   * the focusable viewport, which then becomes a `region`.
   */
  "aria-label"?: string;
  /** The id of a visible heading that names the scrolling region. */
  "aria-labelledby"?: string;
  /**
   * The viewport is in the tab order (0) so keyboard users can scroll it with the arrow keys.
   * Pass -1 only when the content holds its own focusable elements.
   */
  tabIndex?: number;
  /** Classes for the scrolling viewport, inside the root. */
  viewportClassName?: string;
  /** A ref to the scrolling element, to read or set its scroll position. */
  viewportRef?: Ref<HTMLDivElement>;
}

/**
 * A box with a fixed size whose content scrolls behind thin, themed scrollbars, while the
 * browser keeps native scrolling (wheel, touch, keyboard). Give the root a height or width.
 * The viewport is focusable with a visible focus ring, so keyboard users can scroll it with
 * the arrow keys, Page Up/Down, Home and End. Name it with `aria-label` or `aria-labelledby`.
 *
 * By default the scrollbars fade in while the pointer is over the area (`type="hover"`);
 * `type="auto"` shows them whenever the content overflows, and `type="always"` keeps them.
 *
 * @example
 * <ScrollArea aria-label="Release notes" className="h-72 rounded-lg border">
 *   <div className="p-4">…</div>
 * </ScrollArea>
 */
export function ScrollArea({
  orientation = "vertical",
  className,
  viewportClassName,
  viewportRef,
  children,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  tabIndex = 0,
  ...props
}: ScrollAreaProps) {
  const named = Boolean(ariaLabel ?? ariaLabelledBy);
  return (
    <ScrollAreaPrimitive.Root
      data-slot="scroll-area"
      data-orientation={orientation}
      className={cn("relative", className)}
      {...props}
    >
      <ScrollAreaPrimitive.Viewport
        ref={viewportRef}
        data-slot="scroll-area-viewport"
        // A name makes the scroller a landmark-like region that screen readers announce on focus.
        role={named ? "region" : undefined}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        tabIndex={tabIndex}
        className={cn(
          // `isolate` keeps z-indexed content (sticky headers) below the scrollbars.
          "isolate size-full rounded-[inherit]",
          // Inset, so the ring is never clipped by the root or an ancestor's overflow.
          "outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid",
          viewportClassName,
        )}
      >
        {children}
      </ScrollAreaPrimitive.Viewport>
      {orientation !== "horizontal" ? <ScrollBar orientation="vertical" /> : null}
      {orientation !== "vertical" ? <ScrollBar orientation="horizontal" /> : null}
      <ScrollAreaPrimitive.Corner data-slot="scroll-area-corner" />
    </ScrollAreaPrimitive.Root>
  );
}

/**
 * A thin scrollbar with a rounded thumb that can be dragged; clicking the track jumps
 * toward the pointer. `ScrollArea` renders the ones its `orientation` needs, so render this
 * yourself only to add a scrollbar the orientation leaves out.
 *
 * @example
 * <ScrollArea>
 *   <div className="flex w-max gap-4">…</div>
 *   <ScrollBar orientation="horizontal" />
 * </ScrollArea>
 */
export function ScrollBar({
  className,
  orientation = "vertical",
  ...props
}: ComponentProps<typeof ScrollAreaPrimitive.Scrollbar>) {
  return (
    <ScrollAreaPrimitive.Scrollbar
      data-slot="scroll-area-scrollbar"
      orientation={orientation}
      className={cn(
        "flex touch-none p-px select-none",
        "data-[state=hidden]:animate-fade-out data-[state=visible]:animate-fade-in motion-reduce:animate-none",
        orientation === "vertical"
          ? "w-2.5 border-s border-s-transparent"
          : "h-2.5 flex-col border-t border-t-transparent",
        className,
      )}
      {...props}
    >
      <ScrollAreaPrimitive.Thumb
        data-slot="scroll-area-thumb"
        className={cn(
          "relative flex-1 rounded-full bg-border transition-colors duration-150 motion-reduce:transition-none",
          "hover:bg-input/70 active:bg-input forced-colors:bg-[CanvasText]",
        )}
      />
    </ScrollAreaPrimitive.Scrollbar>
  );
}
