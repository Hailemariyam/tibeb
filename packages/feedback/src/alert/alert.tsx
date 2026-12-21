"use client";

import { useSound } from "@tibeb-ui/sound";
import { cn } from "@tibeb-ui/utils";
import { cva } from "class-variance-authority";
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

export type AlertTone = "neutral" | "info" | "success" | "warning" | "destructive";

export const alertVariants = cva(
  [
    "relative grid w-full grid-cols-[0_1fr] items-start gap-y-1 rounded-lg border px-4 py-3 text-sm text-foreground",
    "has-[>[data-slot=alert-icon]]:grid-cols-[auto_1fr] has-[>[data-slot=alert-icon]]:gap-x-3",
    "has-[>[data-slot=alert-dismiss]]:pe-11",
  ],
  {
    variants: {
      tone: {
        neutral:
          "bg-surface text-surface-foreground backdrop-surface *:data-[slot=alert-description]:text-muted-foreground",
        info: "border-info/30 bg-info-soft *:data-[slot=alert-icon]:text-info-emphasis *:data-[slot=alert-title]:text-info-emphasis",
        success:
          "border-success/30 bg-success-soft *:data-[slot=alert-icon]:text-success-emphasis *:data-[slot=alert-title]:text-success-emphasis",
        warning:
          "border-warning/30 bg-warning-soft *:data-[slot=alert-icon]:text-warning-emphasis *:data-[slot=alert-title]:text-warning-emphasis",
        destructive:
          "border-destructive/30 bg-destructive-soft *:data-[slot=alert-icon]:text-destructive-emphasis *:data-[slot=alert-title]:text-destructive-emphasis",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

const defaultIcons: Record<AlertTone, ReactNode> = {
  neutral: <Info />,
  info: <Info />,
  success: <CircleCheck />,
  warning: <TriangleAlert />,
  destructive: <CircleAlert />,
};

export interface AlertProps extends ComponentProps<"div"> {
  tone?: AlertTone;
  /** Replaces the tone's icon. Pass `null` to show no icon. */
  icon?: ReactNode;
  /** Shows a dismiss button that calls this. Remove the alert in response. */
  onDismiss?: () => void;
  /** Accessible name of the dismiss button. Defaults to "Dismiss". */
  dismissLabel?: string;
}

/**
 * A prominent message about the page or a task. Static alerts need no role. When you insert an
 * alert in response to something, add `role="alert"` for urgent errors (announced immediately)
 * or `role="status"` for other updates (announced politely).
 */
export function Alert({
  className,
  tone = "neutral",
  icon,
  onDismiss,
  dismissLabel = "Dismiss",
  children,
  ...props
}: AlertProps) {
  const { play } = useSound();
  const iconNode = icon === undefined ? defaultIcons[tone] : icon;
  return (
    <div
      data-slot="alert"
      data-tone={tone}
      className={cn(alertVariants({ tone }), className)}
      {...props}
    >
      {iconNode ? (
        <span
          data-slot="alert-icon"
          aria-hidden="true"
          className="row-span-2 flex h-5 items-center [&_svg]:size-4"
        >
          {iconNode}
        </span>
      ) : null}
      {children}
      {onDismiss ? (
        <button
          type="button"
          data-slot="alert-dismiss"
          aria-label={dismissLabel}
          onClick={() => {
            play("close");
            onDismiss();
          }}
          className={cn(
            "absolute end-2 top-2 grid size-7 place-items-center rounded-md text-current opacity-70",
            "transition-[opacity,background-color] duration-150 hover:bg-foreground/5 hover:opacity-100 motion-reduce:transition-none",
            "outline-none focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-0 focus-visible:outline-ring",
          )}
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      ) : null}
    </div>
  );
}

export function AlertTitle({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn("col-start-2 leading-5 font-semibold", className)}
      {...props}
    />
  );
}

export function AlertDescription({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        "col-start-2 grid gap-1 leading-relaxed [&_p]:leading-relaxed [&_ul]:list-disc [&_ul]:ps-4",
        className,
      )}
      {...props}
    />
  );
}

/** Buttons or links that act on the alert, placed under the description. */
export function AlertActions({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-actions"
      className={cn("col-start-2 mt-2 flex flex-wrap gap-2", className)}
      {...props}
    />
  );
}
