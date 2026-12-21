"use client";

import { Button, type ButtonProps } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { useEffect, useRef, useState, type ComponentProps } from "react";

export interface SuggestionsProps extends ComponentProps<"div"> {
  /** Wrap the chips onto several lines instead of scrolling them sideways. */
  wrap?: boolean;
}

/**
 * A row of suggested prompts. It scrolls sideways when the chips do not fit (each chip is a
 * button, so Tab reaches and reveals them), or wraps with `wrap`. It is a group named
 * "Suggestions" unless you name it.
 *
 * @example
 * <Suggestions>
 *   <Suggestion suggestion="Price of Guji G1 today?" onSelect={send} />
 *   <Suggestion suggestion="የዛሬው የቡና ዋጋ ስንት ነው?" lang="am" onSelect={send} />
 * </Suggestions>
 */
export function Suggestions({
  wrap = false,
  className,
  "aria-label": ariaLabel = "Suggestions",
  ...props
}: SuggestionsProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: false, end: false });

  // Fade the edges that have more chips beyond them, so a cut-off row reads as scrollable.
  useEffect(() => {
    const row = ref.current;
    if (!row || wrap) return;
    const measure = () => {
      // scrollLeft is negative in right-to-left layouts.
      const scrolled = Math.abs(row.scrollLeft);
      const rest = row.scrollWidth - row.clientWidth - scrolled;
      setEdges((current) =>
        current.start === scrolled > 1 && current.end === rest > 1
          ? current
          : { start: scrolled > 1, end: rest > 1 },
      );
    };
    measure();
    row.addEventListener("scroll", measure, { passive: true });
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    return () => {
      row.removeEventListener("scroll", measure);
      observer.disconnect();
    };
  }, [wrap]);

  return (
    <div
      ref={ref}
      role="group"
      aria-label={ariaLabel}
      data-slot="suggestions"
      data-fade-start={!wrap && edges.start ? "" : undefined}
      data-fade-end={!wrap && edges.end ? "" : undefined}
      className={cn(
        // Padding keeps focus rings clear of the scroll edge.
        "flex w-full gap-2 p-1",
        wrap
          ? "flex-wrap"
          : [
              "overflow-x-auto overscroll-x-contain [scrollbar-width:none]",
              "[--fade-end:0px] [--fade-start:0px] data-fade-end:[--fade-end:3rem] data-fade-start:[--fade-start:3rem]",
              "[mask-image:linear-gradient(to_right,transparent,black_var(--fade-start),black_calc(100%-var(--fade-end)),transparent)]",
              "rtl:[mask-image:linear-gradient(to_left,transparent,black_var(--fade-start),black_calc(100%-var(--fade-end)),transparent)]",
            ],
        className,
      )}
      {...props}
    />
  );
}

export interface SuggestionProps extends Omit<ButtonProps, "onSelect"> {
  /** The prompt. Shown as the label unless children are given. */
  suggestion: string;
  /** Called with the prompt when the chip is pressed. */
  onSelect?: (suggestion: string) => void;
}

/**
 * One suggested prompt, as a rounded outline button. Pressing it calls `onSelect` with the
 * text, usually to send it or fill the prompt input. Set `lang` for a prompt in another
 * language, such as Amharic (`lang="am"`, still left to right).
 */
export function Suggestion({
  suggestion,
  onSelect,
  onClick,
  className,
  children,
  ...props
}: SuggestionProps) {
  return (
    <Button
      variant="outline"
      size="sm"
      data-slot="suggestion"
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) onSelect?.(suggestion);
      }}
      className={cn("shrink-0 rounded-full font-normal", className)}
      {...props}
    >
      {children ?? suggestion}
    </Button>
  );
}
