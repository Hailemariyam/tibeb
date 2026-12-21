"use client";

import { useSound } from "@tibeb-ui/sound";
import { cn } from "@tibeb-ui/utils";
import { Check } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

export interface StepperStep {
  title: ReactNode;
  description?: ReactNode;
}

export type StepStatus = "complete" | "current" | "upcoming";

export interface StepperStatusLabels {
  complete: string;
  current: string;
  upcoming: string;
}

export interface StepperProps extends Omit<ComponentProps<"nav">, "children"> {
  steps: readonly StepperStep[];
  /** Zero-based index of the current step. Steps before it are complete. */
  current: number;
  /** `horizontal` fits above a form; `vertical` suits a sidebar or a long, described process. */
  orientation?: "horizontal" | "vertical";
  /**
   * Makes completed steps buttons that go back to them. Forward navigation is left to the
   * surrounding flow so that each step can be validated first.
   */
  onStepSelect?: (index: number) => void;
  /** Status words read before each step title by screen readers. */
  statusLabels?: StepperStatusLabels;
}

const defaultStatusLabels: StepperStatusLabels = {
  complete: "Completed",
  current: "Current",
  upcoming: "Not started",
};

export function getStepStatus(index: number, current: number): StepStatus {
  if (index < current) return "complete";
  return index === current ? "current" : "upcoming";
}

/**
 * Shows where the user is in a multi-step process. Each step's status is conveyed by its marker,
 * by `aria-current="step"`, and by a status word for screen readers, never by colour alone.
 * In the horizontal layout, titles are visually hidden when the stepper is narrower than 32rem,
 * and descriptions below 56rem, to keep the markers on one line; show the current step's title
 * nearby (MultiStepForm does).
 */
export function Stepper({
  steps,
  current,
  orientation = "horizontal",
  onStepSelect,
  statusLabels = defaultStatusLabels,
  className,
  "aria-label": ariaLabel = "Progress",
  ...props
}: StepperProps) {
  const vertical = orientation === "vertical";
  const { play } = useSound();
  return (
    <nav
      data-slot="stepper"
      data-orientation={orientation}
      aria-label={ariaLabel}
      // Container queries: the layout follows the space the stepper has, not the viewport.
      className={cn("@container", className)}
      {...props}
    >
      <ol className={cn(vertical ? "grid" : "flex items-start")}>
        {steps.map((step, index) => {
          const status = getStepStatus(index, current);
          const isLast = index === steps.length - 1;
          const selectable = Boolean(onStepSelect) && status === "complete";
          const content = (
            <>
              <span
                aria-hidden="true"
                data-slot="stepper-marker"
                className={cn(
                  "grid size-8 shrink-0 place-items-center rounded-full border-2 text-sm font-semibold tabular-nums transition-colors",
                  status === "complete" && "border-primary bg-primary text-primary-foreground",
                  status === "current" && "border-primary bg-background text-primary-emphasis",
                  status === "upcoming" && "border-border bg-background text-muted-foreground",
                )}
              >
                {status === "complete" ? <Check className="size-4" strokeWidth={3} /> : index + 1}
              </span>
              <span
                className={cn(
                  "grid min-w-0 gap-0.5 text-start",
                  vertical ? "pt-1" : "@max-lg:sr-only @lg:pt-1",
                )}
              >
                <span
                  data-slot="stepper-title"
                  className={cn(
                    "text-sm leading-tight font-medium",
                    // In a row, a title stays on one line while there is room. When the row is
                    // tight, a long title breaks into two even lines; single words are never cut.
                    !vertical && "text-balance",
                    status === "upcoming" ? "text-muted-foreground" : "text-foreground",
                  )}
                >
                  <span className="sr-only">{statusLabels[status]}: </span>
                  {step.title}
                </span>
                {step.description ? (
                  <span
                    data-slot="stepper-description"
                    className={cn(
                      "text-xs text-muted-foreground",
                      // Descriptions only fit the horizontal layout when it is wide.
                      !vertical && "@max-4xl:sr-only",
                    )}
                  >
                    {step.description}
                  </span>
                ) : null}
              </span>
            </>
          );
          const itemClasses = cn(
            "flex items-start gap-3 rounded-md text-start",
            selectable &&
              "cursor-pointer outline-offset-2 outline-ring focus-visible:outline-2 focus-visible:outline-solid [&:hover_[data-slot=stepper-title]]:underline",
          );

          return (
            <li
              key={index}
              data-slot="stepper-step"
              data-status={status}
              aria-current={status === "current" ? "step" : undefined}
              className={cn(
                "relative",
                // Steps start from their natural width and share what is left between the
                // connectors, so a long title gets the room it needs before a short one does.
                vertical ? "flex pb-6 last:pb-0" : "flex items-start not-last:flex-auto",
              )}
            >
              {selectable ? (
                <button
                  type="button"
                  className={itemClasses}
                  onClick={() => {
                    play("step");
                    onStepSelect?.(index);
                  }}
                >
                  {content}
                </button>
              ) : (
                <div className={itemClasses}>{content}</div>
              )}
              {isLast ? null : (
                <span
                  aria-hidden="true"
                  data-slot="stepper-connector"
                  className={cn(
                    "rounded-full transition-colors",
                    status === "complete" ? "bg-primary" : "bg-border",
                    vertical
                      ? "absolute start-[15px] top-9 bottom-1 w-0.5"
                      : "mx-2 mt-[15px] h-0.5 min-w-4 flex-1 sm:mx-3",
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
