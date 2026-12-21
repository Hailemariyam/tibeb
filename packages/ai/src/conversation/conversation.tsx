"use client";

import { usePrefersReducedMotion } from "@tibeb-ui/hooks";
import { Button } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { ArrowDown } from "lucide-react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type TouchEvent,
  type WheelEvent,
} from "react";

/** How close to the end, in pixels, still counts as "at the latest message". */
const BOTTOM_THRESHOLD = 48;
const SCROLL_UP_KEYS = new Set(["ArrowUp", "PageUp", "Home"]);

export interface ConversationProps extends ComponentProps<"div"> {
  /**
   * Set while a reply is being written. The log is marked `aria-busy`, so screen readers wait
   * and read the finished reply once instead of every streamed word.
   */
  busy?: boolean;
  /** Classes for the column that holds the messages (padding, gap, max width). */
  contentClassName?: string;
  /** The name of the button that jumps to the latest message. Defaults to "Scroll to latest". */
  scrollButtonLabel?: string;
}

/**
 * The scrolling message list of a chat. It is a `role="log"` region: new messages are read out
 * politely as they are added, and while `busy` is set the log is marked busy so a streamed reply
 * is read once when it is complete, not word by word.
 *
 * It starts at the latest message and stays pinned to the bottom while content streams in.
 * Scrolling up (wheel, touch, arrow keys, Page Up or Home) unpins it, and a "Scroll to latest"
 * button appears; it pins again at the bottom. The list is focusable so keyboard users can
 * scroll it. Give the component a height (or put it in a flex column) and a name.
 *
 * @example
 * <Conversation aria-label="Chat with the export desk" busy={status === "streaming"} className="h-[32rem]">
 *   {messages.map((message) => (
 *     <Message key={message.id} from={message.role}>
 *       <MessageContent>{message.text}</MessageContent>
 *     </Message>
 *   ))}
 * </Conversation>
 */
export function Conversation({
  busy = false,
  className,
  contentClassName,
  scrollButtonLabel = "Scroll to latest",
  children,
  "aria-label": ariaLabel = "Conversation",
  ...props
}: ConversationProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  // Pinned: follow new content. Kept in a ref because it changes inside scroll handlers.
  const pinned = useRef(true);
  // True while a "scroll to latest" animation runs, so its own scroll events do not unpin.
  const returning = useRef(false);
  const [atBottom, setAtBottom] = useState(true);
  const reducedMotion = usePrefersReducedMotion();

  // Start at the latest message.
  useLayoutEffect(() => {
    const scroller = scrollRef.current;
    if (scroller) scroller.scrollTop = scroller.scrollHeight;
  }, []);

  // Follow content as it grows (new messages, streamed words, images loading) while pinned.
  useEffect(() => {
    const scroller = scrollRef.current;
    const content = contentRef.current;
    if (!scroller || !content) return;
    const observer = new ResizeObserver(() => {
      if (pinned.current) scroller.scrollTop = scroller.scrollHeight;
      else setAtBottom(distanceToEnd(scroller) <= BOTTOM_THRESHOLD);
    });
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  const handleScroll = () => {
    const scroller = scrollRef.current;
    if (!scroller) return;
    const bottom = distanceToEnd(scroller) <= BOTTOM_THRESHOLD;
    if (bottom) {
      pinned.current = true;
      returning.current = false;
    } else if (!returning.current) {
      pinned.current = false;
    }
    setAtBottom(bottom);
  };

  // Unpin on the user's intent to read back, before the next streamed word pulls them down.
  const release = () => {
    pinned.current = false;
    returning.current = false;
  };
  const touchY = useRef(0);

  const scrollToLatest = useCallback(() => {
    const scroller = scrollRef.current;
    if (!scroller) return;
    pinned.current = true;
    returning.current = true;
    scroller.scrollTo({ top: scroller.scrollHeight, behavior: reducedMotion ? "auto" : "smooth" });
    // The button disappears at the bottom; keep keyboard focus in the conversation.
    scroller.focus({ preventScroll: true });
  }, [reducedMotion]);

  return (
    <div
      data-slot="conversation"
      className={cn("relative flex min-h-0 flex-col overflow-hidden", className)}
    >
      {/* The wheel, touch and key handlers only watch for scrolling back; they add no action. */}
      {/* eslint-disable-next-line jsx-a11y-x/no-noninteractive-element-interactions */}
      <div
        {...props}
        ref={scrollRef}
        role="log"
        aria-label={ariaLabel}
        aria-live="polite"
        aria-relevant="additions"
        aria-busy={busy || undefined}
        // The log scrolls, so it must be reachable by keyboard (WCAG 2.1.1).
        // eslint-disable-next-line jsx-a11y-x/no-noninteractive-tabindex
        tabIndex={0}
        data-slot="conversation-log"
        onScroll={handleScroll}
        onWheel={(event: WheelEvent) => {
          if (event.deltaY < 0) release();
        }}
        onTouchStart={(event: TouchEvent) => {
          touchY.current = event.touches[0]?.clientY ?? 0;
        }}
        onTouchMove={(event: TouchEvent) => {
          // A finger moving down scrolls the content up.
          if ((event.touches[0]?.clientY ?? 0) > touchY.current) release();
        }}
        onKeyDown={(event: KeyboardEvent) => {
          if (SCROLL_UP_KEYS.has(event.key)) release();
        }}
        className={cn(
          "min-h-0 flex-1 overflow-y-auto overscroll-contain [overflow-anchor:none]",
          "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
        )}
      >
        <div
          ref={contentRef}
          data-slot="conversation-content"
          className={cn("flex min-h-full flex-col gap-6 p-4", contentClassName)}
        >
          {children}
        </div>
      </div>
      {atBottom ? null : (
        <Button
          variant="outline"
          size="sm"
          data-slot="conversation-scroll-button"
          onClick={scrollToLatest}
          startIcon={<ArrowDown aria-hidden="true" />}
          className={cn(
            "absolute inset-x-0 bottom-3 mx-auto w-fit rounded-full shadow-md",
            "animate-fade-in motion-reduce:animate-none",
          )}
        >
          {scrollButtonLabel}
        </Button>
      )}
    </div>
  );
}

function distanceToEnd(element: HTMLElement): number {
  return element.scrollHeight - element.scrollTop - element.clientHeight;
}

export interface ConversationEmptyProps extends Omit<ComponentProps<"div">, "title"> {
  /** A decorative icon above the title. */
  icon?: ReactNode;
  title?: ReactNode;
  description?: ReactNode;
}

/**
 * What a conversation shows before the first message: a greeting, a hint, and often a few
 * `Suggestions`. It fills and centers in the `Conversation`, and is replaced by the messages.
 *
 * @example
 * <Conversation aria-label="Chat">
 *   {messages.length === 0 ? (
 *     <ConversationEmpty icon={<Coffee />} title="Ask about your lots" description="Prices, grades and shipping." />
 *   ) : (
 *     messages.map(renderMessage)
 *   )}
 * </Conversation>
 */
export function ConversationEmpty({
  icon,
  title,
  description,
  className,
  children,
  ...props
}: ConversationEmptyProps) {
  return (
    <div
      data-slot="conversation-empty"
      className={cn(
        "flex flex-1 flex-col items-center justify-center gap-4 px-4 py-8 text-center",
        className,
      )}
      {...props}
    >
      {icon ? (
        <div
          aria-hidden="true"
          className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground [&_svg]:size-5"
        >
          {icon}
        </div>
      ) : null}
      {title || description ? (
        <div className="grid max-w-sm gap-1.5">
          {title ? <p className="text-base font-semibold text-foreground">{title}</p> : null}
          {description ? (
            <p className="text-sm text-balance text-muted-foreground">{description}</p>
          ) : null}
        </div>
      ) : null}
      {children}
    </div>
  );
}
