"use client";

import { useOverlayState, usePortalContainer } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import type { ComponentProps } from "react";

export type DrawerProps = Omit<ComponentProps<typeof DialogPrimitive.Root>, "modal">;

/**
 * A panel that slides in from an edge of the screen for navigation, filters or detail views.
 * It is modal: focus moves into it, stays there, and returns to the trigger when it closes.
 */
export function Drawer({ open, defaultOpen, onOpenChange, ...props }: DrawerProps) {
  const [state, setState] = useOverlayState({ open, defaultOpen, onOpenChange });
  return (
    <DialogPrimitive.Root data-slot="drawer" open={state} onOpenChange={setState} {...props} />
  );
}

export function DrawerTrigger(props: ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="drawer-trigger" {...props} />;
}

export function DrawerClose(props: ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="drawer-close" {...props} />;
}

export const drawerContentVariants = cva(
  [
    "fixed z-50 flex flex-col bg-surface text-surface-foreground shadow-xl backdrop-surface outline-none",
    "data-[state=open]:animate-slide-in data-[state=closed]:animate-slide-out motion-reduce:animate-none",
  ],
  {
    variants: {
      // Logical sides: "start" is the left edge in left-to-right layouts and the right edge in
      // right-to-left ones, and the slide direction follows.
      side: {
        start:
          "inset-y-0 start-0 h-dvh w-[85%] border-e [--tb-slide-from:translateX(-100%)] rtl:[--tb-slide-from:translateX(100%)]",
        end: "inset-y-0 end-0 h-dvh w-[85%] border-s [--tb-slide-from:translateX(100%)] rtl:[--tb-slide-from:translateX(-100%)]",
        top: "inset-x-0 top-0 max-h-[85dvh] rounded-b-xl border-b [--tb-slide-from:translateY(-100%)]",
        bottom:
          "inset-x-0 bottom-0 max-h-[85dvh] rounded-t-xl border-t [--tb-slide-from:translateY(100%)]",
      },
      size: {
        sm: "",
        md: "",
        lg: "",
        xl: "",
        full: "",
      },
    },
    compoundVariants: [
      { side: ["start", "end"], size: "sm", className: "max-w-sm" },
      { side: ["start", "end"], size: "md", className: "max-w-md" },
      { side: ["start", "end"], size: "lg", className: "max-w-lg" },
      { side: ["start", "end"], size: "xl", className: "max-w-2xl" },
      { side: ["start", "end"], size: "full", className: "w-full max-w-none" },
    ],
    defaultVariants: { side: "end", size: "md" },
  },
);

export interface DrawerContentProps
  extends
    ComponentProps<typeof DialogPrimitive.Content>,
    VariantProps<typeof drawerContentVariants> {
  container?: ComponentProps<typeof DialogPrimitive.Portal>["container"];
  /** Render a close button in the top corner. Defaults to true. */
  showCloseButton?: boolean;
  /** Accessible name of the close button. Defaults to "Close". */
  closeLabel?: string;
}

/**
 * The sliding panel with its backdrop. Like a dialog it needs a `DrawerTitle`, and a
 * `DrawerDescription` or `aria-describedby={undefined}`.
 */
export function DrawerContent({
  className,
  side,
  size,
  container,
  showCloseButton = true,
  closeLabel = "Close",
  children,
  ...props
}: DrawerContentProps) {
  return (
    <DialogPrimitive.Portal container={usePortalContainer(container)}>
      <DialogPrimitive.Overlay
        data-slot="drawer-overlay"
        className="fixed inset-0 z-50 bg-scrim data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out motion-reduce:animate-none"
      />
      <DialogPrimitive.Content
        data-slot="drawer-content"
        data-side={side ?? "end"}
        className={cn(drawerContentVariants({ side, size }), className)}
        {...props}
      >
        {children}
        {showCloseButton ? (
          <DialogPrimitive.Close
            data-slot="drawer-close"
            aria-label={closeLabel}
            className={cn(
              "absolute end-3 top-3 grid size-8 place-items-center rounded-md text-muted-foreground",
              "transition-colors duration-150 hover:bg-muted hover:text-foreground motion-reduce:transition-none",
              "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
            )}
          >
            <X aria-hidden="true" className="size-4" />
          </DialogPrimitive.Close>
        ) : null}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export function DrawerHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-header"
      className={cn("grid gap-1.5 border-b p-card pe-12", className)}
      {...props}
    />
  );
}

/** The scrollable middle of the drawer. */
export function DrawerBody({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-body"
      className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain p-card", className)}
      {...props}
    />
  );
}

export function DrawerFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-footer"
      className={cn(
        "flex flex-col-reverse gap-2 border-t p-card sm:flex-row sm:justify-end",
        className,
      )}
      {...props}
    />
  );
}

export function DrawerTitle({ className, ...props }: ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="drawer-title"
      className={cn("font-heading text-lg leading-tight font-semibold", className)}
      {...props}
    />
  );
}

export function DrawerDescription({
  className,
  ...props
}: ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="drawer-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}
