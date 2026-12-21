import { useCopyToClipboard } from "@tibeb-ui/hooks";
import { Button } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { Check, Copy } from "lucide-react";
import { useMemo, type ReactNode } from "react";
import { highlight } from "sugar-high";

export type CodeLanguage = "tsx" | "css" | "shell" | "json" | "text";

export interface CodeBlockProps {
  code: string;
  /** Accessible name for the scrollable code region. */
  label?: string;
  /** Defaults to `tsx`. Token colors come from the `--sh-*` variables in styles.css. */
  language?: CodeLanguage;
  /** A file name or caption shown in a bar above the code. */
  title?: ReactNode;
  /** Classes for the outer frame. */
  className?: string;
  /** Classes for the scrollable `<pre>`. */
  preClassName?: string;
  /** Hide the copy button (when the surrounding UI offers one). */
  hideCopy?: boolean;
}

/** Highlighted, copyable code. The markup comes from our own source strings, escaped by sugar-high. */
export function CodeBlock({
  code,
  label = "Code example",
  language = "tsx",
  title,
  className,
  preClassName,
  hideCopy = false,
}: CodeBlockProps) {
  const text = code.trim();
  const html = useMemo(() => highlightCode(text, language), [text, language]);

  return (
    <div dir="ltr" className={cn("relative overflow-hidden rounded-xl bg-code", className)}>
      {title ? (
        <div className="flex h-10 items-center border-b border-border/60 px-4 font-mono text-xs text-muted-foreground">
          {title}
        </div>
      ) : null}
      <pre
        // Scrollable regions must be reachable by keyboard (WCAG 2.1.1).
        // eslint-disable-next-line jsx-a11y-x/no-noninteractive-tabindex
        tabIndex={0}
        role="region"
        aria-label={label}
        className={cn(
          "max-h-[28rem] overflow-auto py-4 ps-4 pe-14 font-mono text-[13px] leading-6 text-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
          preClassName,
        )}
      >
        <code
          className="sh"
          // Safe: sugar-high escapes the source; only its own <span> markup is added.
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </pre>
      {hideCopy ? null : <CopyButton text={text} className={title ? "top-1" : "top-2.5"} />}
    </div>
  );
}

function highlightCode(code: string, language: CodeLanguage): string {
  if (language === "text") return escapeHtml(code);
  return highlight(code, language === "tsx" ? {} : { lang: language });
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function CopyButton({
  text,
  label = "Copy code",
  className,
}: {
  text: string;
  label?: string;
  className?: string;
}) {
  const { copied, copy } = useCopyToClipboard();
  return (
    <>
      <Button
        variant="ghost"
        size="icon-sm"
        className={cn("absolute end-2.5 size-8 text-muted-foreground hover:bg-muted", className)}
        aria-label={copied ? "Copied" : label}
        onClick={() => void copy(text)}
      >
        {copied ? <Check /> : <Copy />}
      </Button>
      <span role="status" className="sr-only">
        {copied ? "Copied to clipboard" : ""}
      </span>
    </>
  );
}

export function InlineCode({ children }: { children: ReactNode }) {
  return (
    <code
      dir="ltr"
      className="rounded-md bg-muted px-[0.35em] py-[0.15em] font-mono text-[0.85em] text-foreground"
    >
      {children}
    </code>
  );
}
