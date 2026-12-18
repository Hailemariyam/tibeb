"use client";

import { cn } from "@tibeb-ui/utils";
import { Tooltip as TooltipPrimitive } from "radix-ui";
import { createContext, use, type ComponentProps } from "react";
import { usePortalContainer } from "../internal/portal-container.js";

const ProviderPresentContext = createContext(false);

/**
 * Shares open and close delays between tooltips, so moving from one trigger to the next opens
 * the next tooltip immediately. Optional: each `Tooltip` provides its own when none is found.
 */
export function TooltipProvider({
  delayDuration = 300,
  children,
  ...props
}: ComponentProps<typeof TooltipPrimitive.Provider>) {
  return (
    <TooltipPrimitive.Provider delayDuration={delayDuration} {...props}>
      <ProviderPresentContext value={true}>{children}</ProviderPresentContext>
    </TooltipPrimitive.Provider>
  );
}

/**
 * A short text hint shown when its trigger is hovered or focused. Tooltips supplement a visible
 * label or an `aria-label`; they never replace them, and they cannot contain interactive content.
 */
export function Tooltip(props: ComponentProps<typeof TooltipPrimitive.Root>) {
  const hasProvider = use(ProviderPresentContext);
  const root = <TooltipPrimitive.Root data-slot="tooltip" {...props} />;
  return hasProvider ? root : <TooltipProvider>{root}</TooltipProvider>;
}

/** The element that shows the tooltip. Use `asChild` to attach it to a focusable element. */
export function TooltipTrigger(props: ComponentProps<typeof TooltipPrimitive.Trigger>) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />;
}

export interface TooltipContentProps extends ComponentProps<typeof TooltipPrimitive.Content> {
  /** Element to portal into. Defaults to `document.body`. */
  container?: ComponentProps<typeof TooltipPrimitive.Portal>["container"];
  /** Draw an arrow pointing at the trigger. */
  arrow?: boolean;
}

export function TooltipContent({
  className,
  sideOffset = 6,
  container,
  arrow = true,
  children,
  ...props
}: TooltipContentProps) {
  return (
    <TooltipPrimitive.Portal container={usePortalContainer(container)}>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        sideOffset={sideOffset}
        className={cn(
          // Inverted colors keep the hint readable over any content in both modes.
          "z-50 max-w-xs rounded-md bg-foreground px-2.5 py-1.5 text-xs text-balance text-background shadow-md",
          "origin-(--radix-tooltip-content-transform-origin) animate-scale-in data-[state=closed]:animate-scale-out motion-reduce:animate-none",
          className,
        )}
        {...props}
      >
        {children}
        {arrow ? (
          <TooltipPrimitive.Arrow
            width={10}
            height={5}
            className="fill-foreground"
            data-slot="tooltip-arrow"
          />
        ) : null}
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  );
}
