"use client";

import { useControllableState } from "@tibeb-ui/hooks";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { Brain, ChevronDown } from "lucide-react";
import {
  createContext,
  use,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { MessageResponse } from "../response/response.js";

interface ReasoningContextValue {
  streaming: boolean;
  /** Seconds spent thinking, once known. */
  seconds: number | undefined;
}

const ReasoningContext = createContext<ReasoningContextValue>({
  streaming: false,
  seconds: undefined,
});

/** How long the panel stays open after thinking ends, so the last words can be seen. */
const CLOSE_DELAY = 1000;

export interface ReasoningProps extends ComponentProps<typeof Collapsible> {
  /** True while the model is thinking. The panel opens, and closes again when it is false. */
  streaming?: boolean;
  /**
   * How long the model thought, in seconds, for "Thought for 4 seconds". Measured from
   * `streaming` when left out.
   */
  duration?: number;
}

/**
 * The model's reasoning, collapsed under a "Thinking…" line. While `streaming` it opens so the
 * thoughts can be followed, then closes a moment after thinking ends and the line changes to
 * "Thought for 4 seconds". If the user opens or closes it while it streams, it stays as they
 * left it. The trigger is a button announced as expanded or collapsed.
 *
 * @example
 * <Reasoning streaming={phase === "thinking"}>
 *   <ReasoningTrigger />
 *   <ReasoningContent>{reasoningText}</ReasoningContent>
 * </Reasoning>
 */
export function Reasoning({
  streaming = false,
  duration,
  open: openProp,
  defaultOpen,
  onOpenChange,
  className,
  children,
  ...props
}: ReasoningProps) {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen ?? streaming,
    onChange: onOpenChange,
  });
  const [measured, setMeasured] = useState<number>();
  const startedAt = useRef<number | null>(null);
  // Set when the user toggles the panel during this round of thinking.
  const touched = useRef(false);

  // Open when thinking starts; measure the time and close shortly after it ends.
  useEffect(() => {
    if (streaming) {
      startedAt.current = Date.now();
      touched.current = false;
      setOpen(true);
      return;
    }
    if (startedAt.current === null) return;
    setMeasured(Math.max(1, Math.round((Date.now() - startedAt.current) / 1000)));
    startedAt.current = null;
    const timer = setTimeout(() => {
      if (!touched.current) setOpen(false);
    }, CLOSE_DELAY);
    return () => clearTimeout(timer);
  }, [streaming, setOpen]);

  return (
    <ReasoningContext value={{ streaming, seconds: duration ?? measured }}>
      <Collapsible
        data-slot="reasoning"
        data-streaming={streaming ? "" : undefined}
        open={open}
        onOpenChange={(next) => {
          touched.current = true;
          setOpen(next);
        }}
        className={cn("w-full", className)}
        {...props}
      >
        {children}
      </Collapsible>
    </ReasoningContext>
  );
}

export interface ReasoningTriggerProps extends ComponentProps<typeof CollapsibleTrigger> {
  /** Texts for the line. `thoughtFor` gets the seconds. */
  labels?: {
    thinking?: ReactNode;
    thoughtFor?: (seconds: number) => ReactNode;
    thought?: ReactNode;
  };
}

/**
 * The "Thinking…" line that opens and closes the reasoning. Its icon pulses while thinking (not
 * under reduced motion), and then it shows how long it took. Pass children to replace the text.
 */
export function ReasoningTrigger({ labels, className, children, ...props }: ReasoningTriggerProps) {
  const { streaming, seconds } = use(ReasoningContext);
  const text = streaming
    ? (labels?.thinking ?? "Thinking…")
    : seconds !== undefined
      ? (labels?.thoughtFor?.(seconds) ??
        `Thought for ${seconds} ${seconds === 1 ? "second" : "seconds"}`)
      : (labels?.thought ?? "Thought for a few seconds");

  return (
    <CollapsibleTrigger
      data-slot="reasoning-trigger"
      className={cn(
        "group/reasoning inline-flex max-w-full items-center gap-1.5 rounded-md text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground motion-reduce:transition-none",
        "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
        "[&_svg]:size-4 [&_svg]:shrink-0",
        className,
      )}
      {...props}
    >
      {/* The icon pulses, not the text: a fading label would drop below 4.5:1 contrast. */}
      <Brain
        aria-hidden="true"
        className={cn(streaming && "animate-pulse motion-reduce:animate-none")}
      />
      <span className="truncate">{children ?? text}</span>
      <ChevronDown
        aria-hidden="true"
        className="transition-transform duration-200 group-data-[state=open]/reasoning:rotate-180 motion-reduce:transition-none"
      />
    </CollapsibleTrigger>
  );
}

export interface ReasoningContentProps extends ComponentProps<typeof CollapsibleContent> {
  /** The thoughts. A string is rendered as Markdown with `MessageResponse`. */
  children: ReactNode;
}

/** The thoughts, in muted text beside a rule. Strings are rendered as Markdown. */
export function ReasoningContent({ className, children, ...props }: ReasoningContentProps) {
  return (
    <CollapsibleContent data-slot="reasoning-content" className={className} {...props}>
      <div className="mt-3 border-s-2 ps-4 text-muted-foreground">
        {typeof children === "string" ? (
          <MessageResponse className="text-muted-foreground">{children}</MessageResponse>
        ) : (
          children
        )}
      </div>
    </CollapsibleContent>
  );
}
