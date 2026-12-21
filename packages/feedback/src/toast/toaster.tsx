"use client";

import { useSound, type SoundName } from "@tibeb-ui/sound";
import { Button, Spinner } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { cva } from "class-variance-authority";
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from "lucide-react";
import { Toast as ToastPrimitive } from "radix-ui";
import { useEffect, useRef, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { toastStore, type ToastRecord, type ToastTone } from "./toast-store.js";

export type ToastPosition =
  "top-start" | "top-center" | "top-end" | "bottom-start" | "bottom-center" | "bottom-end";

const viewportVariants = cva(
  "fixed z-[100] flex max-h-dvh w-full flex-col gap-2 p-4 outline-none sm:max-w-sm",
  {
    variants: {
      position: {
        // Newest toasts sit nearest the screen edge.
        "top-start": "start-0 top-0 flex-col-reverse",
        "top-center": "inset-x-0 top-0 mx-auto flex-col-reverse",
        "top-end": "end-0 top-0 flex-col-reverse",
        "bottom-start": "start-0 bottom-0",
        "bottom-center": "inset-x-0 bottom-0 mx-auto",
        "bottom-end": "end-0 bottom-0",
      },
    },
    defaultVariants: { position: "bottom-end" },
  },
);

/** The sound each tone plays when a toast appears. Loading is silent; its outcome is not. */
const toneSounds: Record<ToastTone, SoundName | false> = {
  neutral: "notification",
  info: "notification",
  success: "success",
  warning: "warning",
  destructive: "error",
  loading: false,
};

const toneIcons: Record<ToastTone, ReactNode> = {
  neutral: null,
  info: <Info className="text-info-emphasis" />,
  success: <CircleCheck className="text-success-emphasis" />,
  warning: <TriangleAlert className="text-warning-emphasis" />,
  destructive: <CircleAlert className="text-destructive-emphasis" />,
  loading: <Spinner decorative size="sm" className="text-muted-foreground" />,
};

export interface ToasterProps {
  /** Where toasts appear. Defaults to the bottom inline-end corner. */
  position?: ToastPosition;
  /** Default time in milliseconds before a toast closes. Defaults to 5000. */
  duration?: number;
  /** Most toasts shown at once; older ones close first. Defaults to 3. */
  limit?: number;
  /**
   * Name of the notifications region, read when it receives focus. `{hotkey}` is replaced by
   * the keyboard shortcut. Defaults to "Notifications ({hotkey})".
   */
  label?: string;
  /** Keys that move focus to the toasts. Defaults to F8. */
  hotkey?: string[];
  /**
   * Word announced with each toast so screen reader users know where the message came from.
   * Defaults to "Notification".
   */
  toastLabel?: string;
  /** Accessible name of each close button. Defaults to "Close". */
  closeLabel?: string;
  className?: string;
}

/**
 * Renders toasts created with `toast()`. Mount it once, near the root of the app. Toasts pause
 * while hovered or focused, can be swiped away, and are announced to screen readers: errors
 * immediately, other tones politely. F8 moves keyboard focus to them.
 */
export function Toaster({
  position = "bottom-end",
  duration = 5000,
  limit = 3,
  label = "Notifications ({hotkey})",
  hotkey,
  toastLabel = "Notification",
  closeLabel = "Close",
  className,
}: ToasterProps) {
  const toasts = useSyncExternalStore(
    toastStore.subscribe,
    toastStore.getSnapshot,
    toastStore.getSnapshot,
  );

  useEffect(() => {
    const open = toasts.filter((toast) => toast.open);
    for (const toast of open.slice(0, Math.max(0, open.length - limit))) {
      toastStore.dismiss(toast.id);
    }
  }, [toasts, limit]);

  const fromTop = position.startsWith("top");

  return (
    <ToastPrimitive.Provider
      duration={duration}
      label={toastLabel}
      swipeDirection={fromTop ? "up" : "down"}
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} closeLabel={closeLabel} />
      ))}
      <ToastPrimitive.Viewport
        data-slot="toast-viewport"
        hotkey={hotkey}
        label={label}
        className={cn(viewportVariants({ position }), className)}
        style={{ "--tb-toast-enter-offset": fromTop ? "-1rem" : "1rem" } as CSSProperties}
      />
    </ToastPrimitive.Provider>
  );
}

function ToastItem({ toast, closeLabel }: { toast: ToastRecord; closeLabel: string }) {
  const icon = toneIcons[toast.tone];
  const { play } = useSound();
  // Sound once per tone: when the toast appears, and again if it changes tone (a promise toast
  // going from loading to success). The ref also stops repeats when the effect re-runs.
  const announcedTone = useRef<ToastTone | null>(null);
  const sound = toast.sound ?? toneSounds[toast.tone];
  useEffect(() => {
    if (announcedTone.current === toast.tone) return;
    announcedTone.current = toast.tone;
    if (sound) play(sound);
  }, [toast.tone, sound, play]);
  return (
    <ToastPrimitive.Root
      data-slot="toast"
      data-tone={toast.tone}
      open={toast.open}
      onOpenChange={(open) => {
        if (!open) toastStore.dismiss(toast.id);
      }}
      duration={toast.duration}
      // Errors interrupt the screen reader; everything else waits for a pause.
      type={toast.tone === "destructive" ? "foreground" : "background"}
      className={cn(
        "pointer-events-auto relative flex w-full items-start gap-3 overflow-hidden rounded-lg border bg-surface p-4 pe-10 text-surface-foreground shadow-lg backdrop-surface",
        "data-[state=open]:animate-toast-in data-[state=closed]:animate-toast-out",
        "data-[swipe=move]:translate-y-(--radix-toast-swipe-move-y) data-[swipe=move]:transition-none",
        "data-[swipe=cancel]:translate-y-0 data-[swipe=cancel]:transition-transform data-[swipe=end]:animate-swipe-out",
        "motion-reduce:animate-none motion-reduce:transition-none",
      )}
    >
      {icon ? (
        <span
          data-slot="toast-icon"
          aria-hidden="true"
          className="flex h-5 shrink-0 items-center [&_svg]:size-4"
        >
          {icon}
        </span>
      ) : null}
      <div data-slot="toast-content" className="grid min-w-0 flex-1 gap-1">
        <ToastPrimitive.Title data-slot="toast-title" className="text-sm leading-5 font-semibold">
          {toast.title}
        </ToastPrimitive.Title>
        {toast.description ? (
          <ToastPrimitive.Description
            data-slot="toast-description"
            className="text-sm text-muted-foreground"
          >
            {toast.description}
          </ToastPrimitive.Description>
        ) : null}
        {toast.action ? (
          <ToastPrimitive.Action asChild altText={toast.action.altText ?? toast.action.label}>
            <Button
              data-slot="toast-action"
              size="sm"
              variant="outline"
              className="mt-2 w-fit"
              onClick={toast.action.onClick}
            >
              {toast.action.label}
            </Button>
          </ToastPrimitive.Action>
        ) : null}
      </div>
      <ToastPrimitive.Close
        data-slot="toast-close"
        aria-label={closeLabel}
        className={cn(
          "absolute end-2 top-2 grid size-7 place-items-center rounded-md text-muted-foreground",
          "transition-colors duration-150 hover:bg-muted hover:text-foreground motion-reduce:transition-none",
          "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-0 focus-visible:outline-ring",
        )}
      >
        <X aria-hidden="true" className="size-4" />
      </ToastPrimitive.Close>
    </ToastPrimitive.Root>
  );
}
