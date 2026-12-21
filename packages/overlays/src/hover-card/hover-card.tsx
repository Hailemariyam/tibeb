"use client";

import { popoverSurface, usePortalContainer } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { HoverCard as HoverCardPrimitive } from "radix-ui";
import type { ComponentProps } from "react";

export interface HoverCardProps extends ComponentProps<typeof HoverCardPrimitive.Root> {
  /** Milliseconds the pointer rests on the trigger before the card opens. Defaults to 500. */
  openDelay?: number;
  /**
   * Milliseconds before the card closes once the pointer leaves, long enough to move onto the
   * card. Defaults to 300.
   */
  closeDelay?: number;
}

/**
 * A preview of what sits behind a link, shown when the pointer rests on the link or the link
 * gets keyboard focus: a profile behind an @handle, a summary behind an article title. The card
 * is supplementary. Screen readers do not announce it, touch screens never open it, and its
 * links and buttons cannot be reached with Tab, so make the trigger a real link to the full
 * content and keep nothing essential only in the card. It stays open while the pointer is on
 * it and closes with Escape. It plays no sound, like a tooltip.
 *
 * @example
 * <HoverCard>
 *   <HoverCardTrigger asChild>
 *     <Link href="/people/mekdes">@mekdes</Link>
 *   </HoverCardTrigger>
 *   <HoverCardContent>Product designer in Addis Ababa.</HoverCardContent>
 * </HoverCard>
 */
export function HoverCard({ openDelay = 500, closeDelay = 300, ...props }: HoverCardProps) {
  return (
    <HoverCardPrimitive.Root
      data-slot="hover-card"
      openDelay={openDelay}
      closeDelay={closeDelay}
      {...props}
    />
  );
}

/**
 * The link that opens the card. It renders an `<a>`: give it an `href` to the full content,
 * or use `asChild` with a `Link`. Hover and focus open the card; a click follows the link.
 */
export function HoverCardTrigger(props: ComponentProps<typeof HoverCardPrimitive.Trigger>) {
  return <HoverCardPrimitive.Trigger data-slot="hover-card-trigger" {...props} />;
}

export interface HoverCardContentProps extends ComponentProps<typeof HoverCardPrimitive.Content> {
  /** Element to portal into. Defaults to the nearest `PortalContainerProvider`, else `document.body`. */
  container?: ComponentProps<typeof HoverCardPrimitive.Portal>["container"];
  /** Draw an arrow pointing at the trigger. */
  arrow?: boolean;
}

/**
 * The floating card, on the popover surface. It flips to the other side when there is no
 * room, keeps 8px from the viewport edge and narrows to the room it has. Keep it short: a few
 * lines and a small image.
 *
 * @example
 * <HoverCardContent side="top" align="start" arrow>…</HoverCardContent>
 */
export function HoverCardContent({
  className,
  align = "center",
  sideOffset = 6,
  collisionPadding = 8,
  container,
  arrow = false,
  children,
  ...props
}: HoverCardContentProps) {
  return (
    <HoverCardPrimitive.Portal container={usePortalContainer(container)}>
      <HoverCardPrimitive.Content
        data-slot="hover-card-content"
        align={align}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        className={cn(
          popoverSurface,
          // Never wider than the room on its side, so a card beside a link fits on a phone.
          "w-72 max-w-(--radix-hover-card-content-available-width) p-4 text-sm outline-none",
          "origin-(--radix-hover-card-content-transform-origin) data-[state=open]:animate-scale-in data-[state=closed]:animate-scale-out motion-reduce:animate-none",
          className,
        )}
        {...props}
      >
        {children}
        {arrow ? (
          <HoverCardPrimitive.Arrow
            width={12}
            height={6}
            className="fill-surface stroke-border"
            data-slot="hover-card-arrow"
          />
        ) : null}
      </HoverCardPrimitive.Content>
    </HoverCardPrimitive.Portal>
  );
}
