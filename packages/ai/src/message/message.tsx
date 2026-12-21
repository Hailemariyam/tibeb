"use client";

import { useCopyToClipboard } from "@tibeb-ui/hooks";
import { Button, Tooltip, TooltipContent, TooltipTrigger, type ButtonProps } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { Check, Copy } from "lucide-react";
import { createContext, use, type ComponentProps, type ReactNode } from "react";

/** Who wrote a message. */
export type MessageFrom = "user" | "assistant";

const MessageContext = createContext<MessageFrom>("assistant");

export interface MessageProps extends ComponentProps<"div"> {
  /** User messages are a bubble at the end of the line; assistant messages use the full width. */
  from: MessageFrom;
  /** An `Avatar` or icon beside the message. It is decorative: `name` tells who is speaking. */
  avatar?: ReactNode;
  /**
   * Read by screen readers before the message, so the log says who is speaking. Defaults to
   * "You" for user messages and "Assistant" otherwise.
   */
  name?: string;
}

/**
 * One turn in a `Conversation`. A user message is a soft bubble aligned to the end of the line
 * (the right in left-to-right pages, the left in right-to-left ones); an assistant message
 * takes the full width so Markdown, code and tables have room. Put a `MessageContent` in it,
 * and `MessageActions` below it. Screen readers hear the speaker's `name` first.
 *
 * @example
 * <Message from="assistant" avatar={<Avatar size="sm">…</Avatar>}>
 *   <MessageContent>
 *     <MessageResponse>{text}</MessageResponse>
 *   </MessageContent>
 * </Message>
 */
export function Message({ from, avatar, name, className, children, ...props }: MessageProps) {
  const user = from === "user";
  return (
    <MessageContext value={from}>
      <div
        data-slot="message"
        data-from={from}
        className={cn("group/message flex w-full gap-3", user && "flex-row-reverse", className)}
        {...props}
      >
        {avatar ? (
          <div data-slot="message-avatar" aria-hidden="true" className="shrink-0 pt-0.5">
            {avatar}
          </div>
        ) : null}
        <div
          data-slot="message-body"
          className={cn(
            "flex min-w-0 flex-col gap-1.5",
            user ? "max-w-[min(85%,36rem)] items-end" : "flex-1 items-start",
          )}
        >
          <span className="sr-only">{`${name ?? (user ? "You" : "Assistant")}: `}</span>
          {children}
        </div>
      </div>
    </MessageContext>
  );
}

/**
 * The text of a message. In a user message it is the bubble and keeps the line breaks the user
 * typed; in an assistant message it is a full-width column, usually holding a `MessageResponse`.
 *
 * @example
 * <MessageContent>How many bags of Guji G1 are left in Hawassa?</MessageContent>
 */
export function MessageContent({ className, ...props }: ComponentProps<"div">) {
  const from = use(MessageContext);
  return (
    <div
      data-slot="message-content"
      className={cn(
        "min-w-0 text-sm leading-6 text-foreground",
        from === "user"
          ? "rounded-2xl bg-muted px-4 py-2.5 whitespace-pre-wrap [overflow-wrap:anywhere]"
          : "flex w-full flex-col gap-4",
        className,
      )}
      {...props}
    />
  );
}

/**
 * A row of small icon buttons under a message: copy, retry, feedback. It is a named group;
 * each button is its own tab stop.
 *
 * @example
 * <MessageActions>
 *   <MessageCopyAction text={text} />
 *   <MessageAction label="Retry" onClick={retry}><RotateCcw /></MessageAction>
 * </MessageActions>
 */
export function MessageActions({
  className,
  "aria-label": ariaLabel = "Message actions",
  ...props
}: ComponentProps<"div">) {
  const from = use(MessageContext);
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      data-slot="message-actions"
      className={cn(
        "flex items-center gap-0.5",
        from === "user" ? "-me-1.5 justify-end" : "-ms-1.5",
        className,
      )}
      {...props}
    />
  );
}

export interface MessageActionProps extends ButtonProps {
  /** The button's accessible name, also shown as a tooltip. */
  label: string;
  /**
   * Makes it a toggle, such as thumbs up: sets `aria-pressed` and shows the pressed state with
   * a fill and a filled icon, not only a color.
   */
  pressed?: boolean;
}

/**
 * An icon button in `MessageActions`, named by `label` and showing it as a tooltip. Pass
 * `pressed` for feedback toggles such as thumbs up and down.
 *
 * @example
 * <MessageAction label="Good response" pressed={vote === "up"} onClick={() => setVote("up")}>
 *   <ThumbsUp />
 * </MessageAction>
 */
export function MessageAction({
  label,
  pressed,
  className,
  children,
  ...props
}: MessageActionProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={label}
          aria-pressed={pressed}
          data-slot="message-action"
          className={cn(
            "text-muted-foreground hover:text-foreground",
            "aria-pressed:bg-muted aria-pressed:text-foreground aria-pressed:[&_svg]:fill-current",
            "forced-colors:aria-pressed:outline-1 forced-colors:aria-pressed:outline-solid forced-colors:aria-pressed:outline-[Highlight]",
            className,
          )}
          {...props}
        >
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

export interface MessageCopyActionProps extends Omit<MessageActionProps, "label" | "children"> {
  /** The text to copy, usually the message's Markdown. */
  text: string;
  /** Defaults to "Copy". */
  label?: string;
  /** The name for two seconds after copying. Defaults to "Copied". */
  copiedLabel?: string;
}

/**
 * A `MessageAction` that copies the message. Its icon turns into a check and its name into
 * "Copied", and a polite status message confirms the copy.
 *
 * @example
 * <MessageCopyAction text={message.text} />
 */
export function MessageCopyAction({
  text,
  label = "Copy",
  copiedLabel = "Copied",
  onClick,
  ...props
}: MessageCopyActionProps) {
  const { copied, copy } = useCopyToClipboard();
  return (
    <>
      <MessageAction
        label={copied ? copiedLabel : label}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) void copy(text);
        }}
        {...props}
      >
        {copied ? <Check /> : <Copy />}
      </MessageAction>
      <span role="status" className="sr-only">
        {copied ? copiedLabel : ""}
      </span>
    </>
  );
}
