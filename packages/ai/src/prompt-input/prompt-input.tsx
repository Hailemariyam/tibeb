"use client";

import { useControllableState, useIsomorphicLayoutEffect } from "@tibeb-ui/hooks";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
  useField,
  type InputGroupAddonProps,
  type InputGroupButtonProps,
  type InputGroupTextareaProps,
} from "@tibeb-ui/ui";
import { cn, formatNumber } from "@tibeb-ui/utils";
import { ArrowUp, FileText, ImageIcon, Paperclip, RotateCcw, Square, X } from "lucide-react";
import {
  createContext,
  use,
  useId,
  useRef,
  type ChangeEvent,
  type ComponentProps,
  type FormEvent,
  type KeyboardEvent,
  type RefObject,
} from "react";

/**
 * Where the conversation is: `ready` for a new message, `submitted` while waiting for the first
 * words, `streaming` while the reply arrives, `error` when it failed.
 */
export type PromptInputStatus = "ready" | "submitted" | "streaming" | "error";

export interface PromptInputAttachment {
  id: string;
  name: string;
  /** Size in bytes, shown beside the name. */
  size?: number;
  /** A MIME type such as "image/png"; images get an image icon. */
  type?: string;
  /** The picked file, when it came from the file picker. */
  file?: File;
}

export interface PromptInputMessage {
  text: string;
  attachments: PromptInputAttachment[];
}

interface PromptInputContextValue {
  value: string;
  setValue: (value: string) => void;
  status: PromptInputStatus;
  disabled: boolean;
  maxLength: number | undefined;
  overLimit: boolean;
  canSubmit: boolean;
  limitId: string;
  attachments: PromptInputAttachment[];
  removeAttachment: (id: string) => void;
  openFilePicker: () => void;
  onStop: (() => void) | undefined;
  onRetry: (() => void) | undefined;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
}

const PromptInputContext = createContext<PromptInputContextValue | null>(null);

function usePromptInput(part: string): PromptInputContextValue {
  const context = use(PromptInputContext);
  if (!context) throw new Error(`${part} must be used inside <PromptInput>.`);
  return context;
}

const busyStatuses: ReadonlySet<PromptInputStatus> = new Set(["submitted", "streaming"]);

export interface PromptInputProps extends Omit<
  ComponentProps<"form">,
  "onSubmit" | "defaultValue" | "onChange"
> {
  /** Called with the text and attachments when the user sends. Both are cleared afterwards. */
  onSubmit: (message: PromptInputMessage, event: FormEvent<HTMLFormElement>) => void;
  /** The message being written. Leave it out (and use `defaultValue`) to let the input keep it. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Drives the send button (send, stop, retry) and blocks sending while a reply streams. */
  status?: PromptInputStatus;
  /** Called by the stop button while the status is `submitted` or `streaming`. */
  onStop?: () => void;
  /** Called by the retry button when the status is `error` and nothing new was written. */
  onRetry?: () => void;
  /**
   * The most characters a message may have. Longer text is kept (so a paste is never cut) but
   * marked invalid, and sending is blocked until it fits. Show it with `PromptInputCounter`.
   */
  maxLength?: number;
  /** Attached files. Leave it out (and use `defaultAttachments`) to let the input keep them. */
  attachments?: PromptInputAttachment[];
  defaultAttachments?: PromptInputAttachment[];
  onAttachmentsChange?: (attachments: PromptInputAttachment[]) => void;
  /** File types the file picker offers, as in `<input accept>`. */
  accept?: string;
  /** The most files that can be attached. */
  maxFiles?: number;
  disabled?: boolean;
  /** Classes for the bordered box (the `InputGroup`) inside the form. */
  groupClassName?: string;
}

/**
 * The message composer of a chat: a growing text box with a toolbar, attachments and a send
 * button that turns into a stop button while a reply streams. It is a `<form>` built on
 * `InputGroup`, so the box shows focus, invalid and disabled states like other fields.
 *
 * Enter sends and Shift+Enter starts a new line. Enter never sends while an input method (for
 * example Amharic or Japanese) is composing a character, or while a reply is streaming. Name
 * the text box with `aria-label` on `PromptInputTextarea`, a `Field` label, or keep the default
 * "Message".
 *
 * @example
 * <PromptInput status={status} onStop={stop} onSubmit={({ text }) => send(text)}>
 *   <PromptInputTextarea placeholder="Ask about prices, grades or shipping…" />
 *   <PromptInputToolbar>
 *     <PromptInputTools>
 *       <PromptInputAttachButton />
 *     </PromptInputTools>
 *     <PromptInputSubmit />
 *   </PromptInputToolbar>
 * </PromptInput>
 */
export function PromptInput({
  onSubmit,
  value: valueProp,
  defaultValue = "",
  onValueChange,
  status = "ready",
  onStop,
  onRetry,
  maxLength,
  attachments: attachmentsProp,
  defaultAttachments = [],
  onAttachmentsChange,
  accept,
  maxFiles,
  disabled = false,
  className,
  groupClassName,
  children,
  ...props
}: PromptInputProps) {
  const [value, setValue] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
  });
  const [attachments, setAttachments] = useControllableState({
    value: attachmentsProp,
    defaultValue: defaultAttachments,
    onChange: onAttachmentsChange,
  });
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const nextId = useRef(0);
  const limitId = useId();
  const overLimit = maxLength !== undefined && value.length > maxLength;
  const hasContent = value.trim().length > 0 || attachments.length > 0;
  const canSubmit = !disabled && !overLimit && hasContent && !busyStatuses.has(status);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) return;
    onSubmit({ text: value, attachments }, event);
    setValue("");
    setAttachments([]);
  };

  const handleFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0) return;
    const added = files.map((file) => ({
      id: `attachment-${nextId.current++}`,
      name: file.name,
      size: file.size,
      type: file.type,
      file,
    }));
    const next = [...attachments, ...added];
    setAttachments(maxFiles === undefined ? next : next.slice(0, maxFiles));
    textareaRef.current?.focus();
  };

  const context: PromptInputContextValue = {
    value,
    setValue,
    status,
    disabled,
    maxLength,
    overLimit,
    canSubmit,
    limitId,
    attachments,
    removeAttachment: (id) => {
      setAttachments(attachments.filter((attachment) => attachment.id !== id));
      textareaRef.current?.focus();
    },
    openFilePicker: () => fileInputRef.current?.click(),
    onStop,
    onRetry,
    textareaRef,
  };

  return (
    <PromptInputContext value={context}>
      <form
        data-slot="prompt-input"
        data-status={status}
        noValidate
        onSubmit={handleSubmit}
        // min-w-0 lets a grid or flex parent shrink it: a long unbroken word wraps instead of
        // widening the box.
        className={cn("w-full min-w-0", className)}
        {...props}
      >
        <InputGroup className={cn("rounded-xl", groupClassName)}>{children}</InputGroup>
        <input
          ref={fileInputRef}
          type="file"
          multiple={maxFiles !== 1}
          accept={accept}
          disabled={disabled}
          onChange={handleFiles}
          hidden
        />
        {maxLength !== undefined ? (
          <span id={limitId} className="sr-only">
            Up to {formatNumber(maxLength)} characters.
          </span>
        ) : null}
      </form>
    </PromptInputContext>
  );
}

export type PromptInputTextareaProps = Omit<InputGroupTextareaProps, "value" | "defaultValue">;

/**
 * The growing text box of a `PromptInput`. It starts one line tall and grows up to about ten
 * lines, then scrolls. Enter sends, Shift+Enter adds a line, and nothing is sent while an input
 * method is composing. Named "Message" unless you pass a label.
 *
 * @example
 * <PromptInputTextarea placeholder="Ask about prices, grades or shipping…" />
 */
export function PromptInputTextarea({
  className,
  onChange,
  onKeyDown,
  placeholder = "Ask anything…",
  ...props
}: PromptInputTextareaProps) {
  const prompt = usePromptInput("PromptInputTextarea");
  const field = useField();
  const named = Boolean(field || props["aria-label"] || props["aria-labelledby"] || props.id);
  const { textareaRef, value } = prompt;

  // Browsers without `field-sizing: content` grow the box from its scroll height instead.
  useIsomorphicLayoutEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea || typeof CSS === "undefined" || CSS.supports("field-sizing", "content")) {
      return;
    }
    textarea.style.height = "auto";
    textarea.style.height = `${textarea.scrollHeight + 2}px`;
  }, [textareaRef, value]);

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.key !== "Enter" || event.shiftKey) return;
    // 229 is the key code browsers report while an input method is composing.
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    if (prompt.canSubmit) event.currentTarget.form?.requestSubmit();
  };

  return (
    <InputGroupTextarea
      ref={textareaRef}
      autoResize
      rows={1}
      value={value}
      placeholder={placeholder}
      disabled={prompt.disabled}
      invalid={prompt.overLimit || undefined}
      aria-label={named ? undefined : "Message"}
      aria-describedby={
        [props["aria-describedby"], prompt.maxLength !== undefined ? prompt.limitId : undefined]
          .filter(Boolean)
          .join(" ") || undefined
      }
      enterKeyHint="send"
      onChange={(event) => {
        onChange?.(event);
        prompt.setValue(event.target.value);
      }}
      onKeyDown={handleKeyDown}
      className={cn("min-h-12 max-h-52 px-3.5 pt-3 pb-1.5", className)}
      {...props}
    />
  );
}

/**
 * The row under the text box: tools at the start, the send button at the end. Clicking its
 * empty space focuses the text box.
 *
 * @example
 * <PromptInputToolbar>
 *   <PromptInputTools>…</PromptInputTools>
 *   <PromptInputSubmit />
 * </PromptInputToolbar>
 */
export function PromptInputToolbar({ className, ...props }: Omit<InputGroupAddonProps, "align">) {
  return (
    <InputGroupAddon
      align="block-end"
      data-slot="prompt-input-toolbar"
      className={cn("justify-between gap-2 ps-2 pe-2 pb-2", className)}
      {...props}
    />
  );
}

/** Groups the buttons at the start of the toolbar: attach, search, a model picker. */
export function PromptInputTools({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="prompt-input-tools"
      className={cn("flex min-w-0 items-center gap-1", className)}
      {...props}
    />
  );
}

/**
 * A toolbar button. Ghost and small by default; for an on/off tool such as web search, pass
 * `aria-pressed`. Icon-only buttons need an `aria-label`.
 *
 * @example
 * <PromptInputButton aria-pressed={search} onClick={() => setSearch(!search)}>
 *   <Globe aria-hidden="true" /> Search
 * </PromptInputButton>
 */
export function PromptInputButton({ className, size = "sm", ...props }: InputGroupButtonProps) {
  return (
    <InputGroupButton
      data-slot="prompt-input-button"
      size={size}
      className={cn(
        "text-muted-foreground hover:text-foreground aria-pressed:bg-primary-soft aria-pressed:text-primary-emphasis",
        "forced-colors:aria-pressed:outline-1 forced-colors:aria-pressed:outline-solid forced-colors:aria-pressed:outline-[Highlight]",
        className,
      )}
      {...props}
    />
  );
}

/** Opens the file picker. The picked files show as `PromptInputAttachments` chips. */
export function PromptInputAttachButton({
  "aria-label": ariaLabel = "Attach files",
  onClick,
  ...props
}: InputGroupButtonProps) {
  const prompt = usePromptInput("PromptInputAttachButton");
  return (
    <PromptInputButton
      size="icon-sm"
      aria-label={ariaLabel}
      disabled={prompt.disabled}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) prompt.openFilePicker();
      }}
      {...props}
    >
      <Paperclip />
    </PromptInputButton>
  );
}

/**
 * The attached files, as chips above the text box. Each chip has a remove button named
 * "Remove <file name>"; after removing, focus returns to the text box. Renders nothing when
 * there are no attachments.
 */
export function PromptInputAttachments({
  className,
  ...props
}: Omit<InputGroupAddonProps, "align" | "children">) {
  const prompt = usePromptInput("PromptInputAttachments");
  if (prompt.attachments.length === 0) return null;
  return (
    <InputGroupAddon
      align="block-start"
      data-slot="prompt-input-attachments"
      className={cn("flex-wrap gap-1.5 px-2.5 pt-2.5", className)}
      {...props}
    >
      <ul aria-label="Attachments" className="flex flex-wrap gap-1.5">
        {prompt.attachments.map((attachment) => (
          <li
            key={attachment.id}
            data-slot="prompt-input-attachment"
            className="inline-flex h-7 max-w-56 items-center gap-1.5 rounded-md border bg-surface ps-2 text-xs text-foreground"
          >
            {attachment.type?.startsWith("image/") ? (
              <ImageIcon aria-hidden="true" className="size-3.5 text-muted-foreground" />
            ) : (
              <FileText aria-hidden="true" className="size-3.5 text-muted-foreground" />
            )}
            <span className="min-w-0 truncate">{attachment.name}</span>
            {attachment.size !== undefined ? (
              <span className="shrink-0 text-muted-foreground tabular-nums">
                {formatBytes(attachment.size)}
              </span>
            ) : null}
            <InputGroupButton
              size="icon-xs"
              aria-label={`Remove ${attachment.name}`}
              disabled={prompt.disabled}
              onClick={() => prompt.removeAttachment(attachment.id)}
              className="me-0.5 text-muted-foreground hover:text-foreground"
            >
              <X />
            </InputGroupButton>
          </li>
        ))}
      </ul>
    </InputGroupAddon>
  );
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${formatNumber(bytes / 1024, { maximumFractionDigits: 0 })} KB`;
  return `${formatNumber(bytes / 1024 / 1024, { maximumFractionDigits: 1 })} MB`;
}

/**
 * Shows how many characters are used of `maxLength`, such as "120 / 500". It turns red and
 * says so to screen readers once, politely, when the message is too long.
 */
export function PromptInputCounter({ className, ...props }: ComponentProps<"span">) {
  const prompt = usePromptInput("PromptInputCounter");
  if (prompt.maxLength === undefined) return null;
  return (
    <span
      data-slot="prompt-input-counter"
      className={cn(
        "px-1 text-xs tabular-nums",
        prompt.overLimit ? "font-medium text-destructive-emphasis" : "text-muted-foreground",
        className,
      )}
      {...props}
    >
      <span aria-hidden="true">
        {formatNumber(prompt.value.length)} / {formatNumber(prompt.maxLength)}
      </span>
      <span aria-live="polite" className="sr-only">
        {prompt.overLimit ? "The message is longer than the limit." : ""}
      </span>
    </span>
  );
}

export interface PromptInputSubmitProps extends Omit<InputGroupButtonProps, "children"> {
  /** Overrides the status from `PromptInput`. */
  status?: PromptInputStatus;
  /** Button names for each state. */
  labels?: { send?: string; stop?: string; retry?: string };
}

/**
 * The send button. It follows the status: an arrow that sends while `ready` (disabled until
 * there is something to send), a stop square while `submitted` or `streaming` (calls `onStop`),
 * and a retry arrow on `error` (calls `onRetry` unless a new message was written, which it
 * sends). It stays the same element, so keyboard focus is kept as it changes.
 *
 * @example
 * <PromptInputSubmit labels={{ send: "ላክ" }} />
 */
export function PromptInputSubmit({
  status: statusProp,
  labels,
  className,
  onClick,
  ...props
}: PromptInputSubmitProps) {
  const prompt = usePromptInput("PromptInputSubmit");
  const status = statusProp ?? prompt.status;
  const busy = busyStatuses.has(status);
  const retry = status === "error" && !prompt.value.trim() && prompt.onRetry !== undefined;
  const label = busy
    ? (labels?.stop ?? "Stop")
    : retry
      ? (labels?.retry ?? "Retry")
      : (labels?.send ?? "Send message");

  return (
    <InputGroupButton
      variant="primary"
      size="icon-sm"
      type={busy || retry ? "button" : "submit"}
      aria-label={label}
      data-slot="prompt-input-submit"
      data-status={status}
      disabled={prompt.disabled || (!busy && !retry && !prompt.canSubmit)}
      sound={busy || retry ? "tap" : false}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        if (busy) prompt.onStop?.();
        else if (retry) prompt.onRetry?.();
      }}
      className={cn("rounded-lg shadow-xs", className)}
      {...props}
    >
      {busy ? <Square className="size-3.5 fill-current" /> : retry ? <RotateCcw /> : <ArrowUp />}
    </InputGroupButton>
  );
}
