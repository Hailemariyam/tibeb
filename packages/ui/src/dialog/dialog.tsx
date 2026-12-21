"use client";

import { cn } from "@tibeb-ui/utils";
import { useOverlayState } from "../internal/use-overlay-state.js";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { usePortalContainer } from "../internal/portal-container.js";

export type DialogProps = Omit<ComponentProps<typeof DialogPrimitive.Root>, "modal">;

/**
 * Root of a modal dialog. Controlled with `open` + `onOpenChange`, or uncontrolled with a
 * `DialogTrigger`. Focus moves into the dialog, stays there, and returns to the trigger on close.
 * Dialogs are always modal; use a popover for non-blocking content.
 */
export function Dialog({ open, defaultOpen, onOpenChange, ...props }: DialogProps) {
  const [state, setState] = useOverlayState({ open, defaultOpen, onOpenChange });
  return (
    <DialogPrimitive.Root data-slot="dialog" open={state} onOpenChange={setState} {...props} />
  );
}

export function DialogTrigger(props: ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />;
}

/** Closes the dialog. Use `asChild` to turn a `Button` into a close action. */
export function DialogClose(props: ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

export const dialogContentVariants = cva(
  [
    "relative grid w-full gap-4 rounded-xl border bg-surface p-6 text-surface-foreground shadow-xl backdrop-surface",
    "outline-none data-[state=open]:animate-scale-in data-[state=closed]:animate-scale-out motion-reduce:animate-none",
  ],
  {
    variants: {
      size: {
        sm: "max-w-sm",
        md: "max-w-lg",
        lg: "max-w-2xl",
        xl: "max-w-4xl",
        full: "max-w-none",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export interface DialogContentProps
  extends
    ComponentProps<typeof DialogPrimitive.Content>,
    VariantProps<typeof dialogContentVariants> {
  /** Element to portal into. Defaults to `document.body`. */
  container?: ComponentProps<typeof DialogPrimitive.Portal>["container"];
  /** Render a close button in the top corner. Defaults to true. */
  showCloseButton?: boolean;
  /** Accessible name of the close button. Defaults to "Close"; translate it for your locale. */
  closeLabel?: string;
}

/**
 * The dialog panel with its backdrop. Every dialog needs a `DialogTitle`; add a
 * `DialogDescription` or pass `aria-describedby={undefined}` when there is none.
 * Long content scrolls the backdrop, so the dialog never overflows small screens.
 */
export function DialogContent({
  className,
  size,
  container,
  showCloseButton = true,
  closeLabel = "Close",
  children,
  ...props
}: DialogContentProps) {
  return (
    <DialogPrimitive.Portal container={usePortalContainer(container)}>
      <DialogPrimitive.Overlay
        data-slot="dialog-overlay"
        className={cn(
          "fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-scrim p-4 sm:p-6",
          "data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out motion-reduce:animate-none",
        )}
      >
        <DialogPrimitive.Content
          data-slot="dialog-content"
          className={cn(dialogContentVariants({ size }), className)}
          {...props}
        >
          {children}
          {showCloseButton ? (
            <DialogPrimitive.Close
              data-slot="dialog-close"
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
      </DialogPrimitive.Overlay>
    </DialogPrimitive.Portal>
  );
}

export function DialogHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("grid gap-1.5 pe-8 text-start", className)}
      {...props}
    />
  );
}

/** Action row. Stacks on small screens with the primary action on top. */
export function DialogFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn("flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)}
      {...props}
    />
  );
}

export function DialogTitle({ className, ...props }: ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("font-heading text-lg leading-tight font-semibold", className)}
      {...props}
    />
  );
}

export function DialogDescription({
  className,
  ...props
}: ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}
