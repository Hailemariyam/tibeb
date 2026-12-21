"use client";

import { useControllableState, useCopyToClipboard } from "@tibeb-ui/hooks";
import { useSound } from "@tibeb-ui/sound";
import { Button, Tooltip, TooltipContent, TooltipTrigger } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { Check, Copy, FileCode2, SquareTerminal } from "lucide-react";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import {
  codeBlockLanguageNames,
  highlightLines,
  type CodeBlockLanguage,
  type HighlightedToken,
} from "./highlight.js";

export interface CodeBlockLabels {
  /** The copy button's name. Defaults to "Copy code". */
  copy?: string;
  /** The button's name for two seconds after copying. Defaults to "Copied". */
  copied?: string;
  /** Announced politely after copying. Defaults to "Copied to clipboard". */
  copiedAnnouncement?: string;
  /** Announced when the browser refuses to copy. Defaults to "Could not copy the code". */
  copyFailed?: string;
}

const defaultLabels: Required<CodeBlockLabels> = {
  copy: "Copy code",
  copied: "Copied",
  copiedAnnouncement: "Copied to clipboard",
  copyFailed: "Could not copy the code",
};

/** Options shared by `CodeBlock` and `CodeBlockGroup`. */
interface CodeBodyOptions {
  /** Number the lines. Numbers are not copied or read out. */
  showLineNumbers?: boolean;
  /** Lines to mark, counted from 1, such as `[3, 5]`. */
  highlightLines?: readonly number[];
  /** Wrap long lines instead of scrolling sideways. */
  wrap?: boolean;
  /**
   * The tallest the code gets before it scrolls: a CSS length or a number of pixels. Pass
   * `"none"` to show every line. Defaults to "24rem".
   */
  maxHeight?: number | string;
}

export interface CodeBlockProps
  extends Omit<ComponentProps<"div">, "children" | "onCopy">, CodeBodyOptions {
  /** The source to show and copy. Trailing blank lines are dropped. */
  code: string;
  /** Picks the grammar for highlighting. Defaults to "tsx". */
  language?: CodeBlockLanguage;
  /** A file name or caption shown in a header bar above the code, such as "app/page.tsx". */
  filename?: ReactNode;
  /**
   * Accessible name of the code when it scrolls (it then becomes a focusable region). Defaults
   * to the filename when it is text, otherwise to the language, as in "TSX code".
   */
  label?: string;
  /** Show the copy button. Defaults to true. */
  copyable?: boolean;
  /** Called with the code after it was copied. */
  onCopy?: (code: string) => void;
  labels?: CodeBlockLabels;
}

/**
 * Highlighted, copyable source code: a snippet in documentation, a file in a review, or code an
 * assistant wrote. Highlighting comes from sugar-high and is rendered as React text, so the
 * code is always escaped. Token colors come from the `--sh-*` CSS variables that
 * `@tibeb-ui/data-display/styles.css` sets for light and dark mode; override any of them to
 * restyle.
 *
 * The copy button's name changes to "Copied" and a polite status message is announced. When
 * the code is taller or wider than its box it scrolls, and the scroll area becomes a named,
 * focusable region so keyboard users can scroll it with the arrow keys. Line numbers are hidden
 * from screen readers and left out of a text selection. Code is always laid out left to right.
 *
 * @example
 * <CodeBlock
 *   filename="lib/price.ts"
 *   language="ts"
 *   showLineNumbers
 *   highlightLines={[2]}
 *   code={`export function priceInBirr(usd: number, rate: number) {\n  return usd * rate;\n}`}
 * />
 */
export function CodeBlock({
  code,
  language = "tsx",
  filename,
  label,
  copyable = true,
  onCopy,
  labels,
  showLineNumbers,
  highlightLines: marked,
  wrap,
  maxHeight,
  className,
  ...props
}: CodeBlockProps) {
  const text = trimCode(code);
  const regionLabel =
    label ?? (typeof filename === "string" ? filename : `${codeBlockLanguageNames[language]} code`);
  const copyButton = copyable ? (
    <CodeBlockCopyButton code={text} onCopy={onCopy} labels={labels} />
  ) : null;

  return (
    <div
      data-slot="code-block"
      data-language={language}
      dir="ltr"
      className={cn(
        "group/code-block relative min-w-0 overflow-hidden rounded-lg border bg-code text-foreground",
        className,
      )}
      {...props}
    >
      {filename ? (
        <div
          data-slot="code-block-header"
          className="flex h-10 items-center gap-2 border-b ps-3.5 pe-1 text-xs text-muted-foreground [&_svg]:size-4 [&_svg]:shrink-0"
        >
          {language === "bash" || language === "shell" ? (
            <SquareTerminal aria-hidden="true" />
          ) : (
            <FileCode2 aria-hidden="true" />
          )}
          <span data-slot="code-block-filename" className="min-w-0 flex-1 truncate font-mono">
            {filename}
          </span>
          {copyButton}
        </div>
      ) : copyButton ? (
        <div className="absolute end-1.5 top-1.5 z-10 rounded-md bg-code">{copyButton}</div>
      ) : null}
      <CodeBody
        code={text}
        language={language}
        label={regionLabel}
        showLineNumbers={showLineNumbers}
        highlightLines={marked}
        wrap={wrap}
        maxHeight={maxHeight}
        reserveCopySpace={!filename && copyable}
      />
    </div>
  );
}

export interface CodeBlockGroupItem {
  /** Identifies the tab. */
  value: string;
  /** The tab's text, such as "pnpm" or "page.tsx". */
  label: ReactNode;
  code: string;
  /** Defaults to "tsx". */
  language?: CodeBlockLanguage;
}

export interface CodeBlockGroupProps
  extends
    Omit<ComponentProps<"div">, "children" | "defaultValue" | "onChange" | "onCopy">,
    CodeBodyOptions {
  /** One tab per file or command. */
  items: readonly CodeBlockGroupItem[];
  /** The shown tab. Leave it out (and use `defaultValue`) to let the group keep it. */
  value?: string;
  /** Defaults to the first item. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Names the row of tabs, such as "Package manager". Required for screen readers. */
  label: string;
  copyable?: boolean;
  onCopy?: (code: string) => void;
  labels?: CodeBlockLabels;
}

/**
 * Several code blocks in one frame, switched with tabs: the same command for each package
 * manager, or the files of one example. The tabs follow the ARIA tabs pattern: Tab moves into
 * the row, arrow keys, Home and End move between tabs and show them, and Tab again moves to the
 * copy button and the code. The copy button copies the shown tab.
 *
 * @example
 * <CodeBlockGroup
 *   label="Package manager"
 *   items={[
 *     { value: "pnpm", label: "pnpm", language: "bash", code: "pnpm add @tibeb-ui/ai" },
 *     { value: "npm", label: "npm", language: "bash", code: "npm install @tibeb-ui/ai" },
 *   ]}
 * />
 */
export function CodeBlockGroup({
  items,
  value: valueProp,
  defaultValue,
  onValueChange,
  label,
  copyable = true,
  onCopy,
  labels,
  showLineNumbers,
  highlightLines: marked,
  wrap,
  maxHeight,
  className,
  ...props
}: CodeBlockGroupProps) {
  const { play } = useSound();
  const baseId = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [value, setValue] = useControllableState<string | undefined>({
    value: valueProp,
    defaultValue: defaultValue ?? items[0]?.value,
    onChange: (next) => {
      if (next !== undefined) onValueChange?.(next);
    },
  });
  const activeIndex = Math.max(
    0,
    items.findIndex((item) => item.value === value),
  );
  const active = items[activeIndex];
  if (!active) return null;
  const language = active.language ?? "tsx";
  const tabId = (index: number) => `${baseId}-tab-${index}`;
  const panelId = `${baseId}-panel`;

  const select = (index: number, focus: boolean) => {
    const item = items[index];
    if (!item) return;
    if (item.value !== active.value) play("select");
    setValue(item.value);
    if (focus) tabRefs.current[index]?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const last = items.length - 1;
    const next =
      event.key === "ArrowRight"
        ? activeIndex === last
          ? 0
          : activeIndex + 1
        : event.key === "ArrowLeft"
          ? activeIndex === 0
            ? last
            : activeIndex - 1
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? last
              : -1;
    if (next === -1) return;
    event.preventDefault();
    select(next, true);
  };

  return (
    <div
      data-slot="code-block-group"
      dir="ltr"
      className={cn(
        "relative min-w-0 overflow-hidden rounded-lg border bg-code text-foreground",
        className,
      )}
      {...props}
    >
      <div
        data-slot="code-block-header"
        className="flex h-10 items-center gap-2 border-b ps-1.5 pe-1"
      >
        <div
          role="tablist"
          aria-label={label}
          data-slot="code-block-tabs"
          className="flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto [scrollbar-width:none]"
        >
          {items.map((item, index) => {
            const selected = index === activeIndex;
            return (
              <button
                key={item.value}
                ref={(node) => {
                  tabRefs.current[index] = node;
                }}
                type="button"
                role="tab"
                id={tabId(index)}
                aria-selected={selected}
                aria-controls={panelId}
                tabIndex={selected ? 0 : -1}
                data-slot="code-block-tab"
                data-state={selected ? "active" : "inactive"}
                onClick={() => select(index, false)}
                onKeyDown={handleKeyDown}
                className={cn(
                  "relative inline-flex h-7 shrink-0 items-center rounded-md px-2.5 font-mono text-xs whitespace-nowrap select-none",
                  "transition-colors duration-150 motion-reduce:transition-none",
                  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
                  selected
                    ? "bg-surface text-foreground shadow-xs ring-1 ring-border forced-colors:outline-2 forced-colors:outline-offset-[-2px] forced-colors:outline-[Highlight]"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        {copyable ? (
          <CodeBlockCopyButton code={trimCode(active.code)} onCopy={onCopy} labels={labels} />
        ) : null}
      </div>
      <CodeBody
        code={trimCode(active.code)}
        language={language}
        showLineNumbers={showLineNumbers}
        highlightLines={marked}
        wrap={wrap}
        maxHeight={maxHeight}
        panel={{ id: panelId, labelledBy: tabId(activeIndex) }}
      />
    </div>
  );
}

function trimCode(code: string): string {
  return code.replace(/\s+$/, "");
}

interface CodeBodyProps extends CodeBodyOptions {
  code: string;
  language: CodeBlockLanguage;
  label?: string;
  /** Keep the first line clear of a floating copy button. */
  reserveCopySpace?: boolean;
  /** Render as the tab panel of a group instead of a stand-alone region. */
  panel?: { id: string; labelledBy: string };
}

function CodeBody({
  code,
  language,
  label,
  showLineNumbers = false,
  highlightLines: marked,
  wrap = false,
  maxHeight = "24rem",
  reserveCopySpace = false,
  panel,
}: CodeBodyProps) {
  const lines = useMemo(() => highlightLines(code, language), [code, language]);
  const markedLines = useMemo(() => new Set(marked ?? []), [marked]);
  const scrollRef = useRef<HTMLPreElement>(null);
  const scrollable = useIsScrollable(scrollRef);
  const digits = String(lines.length).length;
  const hasMarks = markedLines.size > 0;

  // A tab panel is always focusable (APG); a stand-alone block only when it scrolls, so short
  // snippets do not add tab stops.
  const regionProps = panel
    ? { role: "tabpanel", id: panel.id, "aria-labelledby": panel.labelledBy, tabIndex: 0 }
    : scrollable
      ? { role: "region", "aria-label": label, tabIndex: 0 }
      : {};

  return (
    <pre
      ref={scrollRef}
      data-slot="code-block-content"
      className={cn(
        "m-0 overflow-auto py-3.5 font-mono text-[0.8125rem] leading-6",
        "max-h-(--code-block-max-height) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
      )}
      style={
        {
          "--code-block-max-height": typeof maxHeight === "number" ? `${maxHeight}px` : maxHeight,
        } as CSSProperties
      }
      {...regionProps}
    >
      <code
        data-slot="code-block-code"
        className={cn("grid", wrap ? "w-full" : "w-max min-w-full")}
        style={{ "--code-block-digits": digits } as CSSProperties}
      >
        {lines.map((tokens, index) => {
          const number = index + 1;
          const isMarked = markedLines.has(number);
          return (
            <span
              key={index}
              data-slot="code-block-line"
              data-highlighted={isMarked ? "" : undefined}
              className={cn(
                "flex min-h-6 ps-4",
                reserveCopySpace && index === 0 ? "pe-12" : "pe-4",
                hasMarks && "border-s-2 border-transparent ps-3.5",
                // A marked line moves away from the text color (lighter in light mode, darker in
                // dark mode), so syntax colors keep their contrast; the bar marks it in forced colors.
                isMarked && "border-primary bg-background",
              )}
            >
              {showLineNumbers ? (
                <span
                  aria-hidden="true"
                  data-slot="code-block-line-number"
                  className={cn(
                    "me-4 inline-block w-[calc(var(--code-block-digits)*1ch)] shrink-0 text-end select-none",
                    isMarked ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {number}
                </span>
              ) : null}
              <span
                className={cn(
                  "min-w-0 flex-1",
                  wrap ? "whitespace-pre-wrap [overflow-wrap:anywhere]" : "whitespace-pre",
                )}
              >
                <Tokens tokens={tokens} />
              </span>
            </span>
          );
        })}
      </code>
    </pre>
  );
}

function Tokens({ tokens }: { tokens: HighlightedToken[] }) {
  return tokens.map((token, index) =>
    token.type === "space" || token.type === "break" ? (
      token.value
    ) : (
      <span
        key={index}
        className={`sh__token--${token.type}`}
        style={{ color: `var(--sh-${token.type})` }}
      >
        {token.value}
      </span>
    ),
  );
}

/** True while the element's content is larger than its box. */
function useIsScrollable(ref: { current: HTMLElement | null }): boolean {
  const [scrollable, setScrollable] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () =>
      setScrollable(
        element.scrollHeight > element.clientHeight + 1 ||
          element.scrollWidth > element.clientWidth + 1,
      );
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    if (element.firstElementChild) observer.observe(element.firstElementChild);
    return () => observer.disconnect();
  }, [ref]);
  return scrollable;
}

function CodeBlockCopyButton({
  code,
  onCopy,
  labels,
}: {
  code: string;
  onCopy?: (code: string) => void;
  labels?: CodeBlockLabels;
}) {
  const text = { ...defaultLabels, ...labels };
  const { copied, error, copy } = useCopyToClipboard();
  const name = copied ? text.copied : text.copy;
  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            data-slot="code-block-copy"
            aria-label={name}
            className="text-muted-foreground hover:text-foreground"
            onClick={async () => {
              if (await copy(code)) onCopy?.(code);
            }}
          >
            {copied ? <Check /> : <Copy />}
          </Button>
        </TooltipTrigger>
        <TooltipContent>{name}</TooltipContent>
      </Tooltip>
      <span role="status" className="sr-only">
        {copied ? text.copiedAnnouncement : error ? text.copyFailed : ""}
      </span>
    </>
  );
}
