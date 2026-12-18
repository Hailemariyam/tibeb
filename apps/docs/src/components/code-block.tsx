import { useCopyToClipboard } from "@tibeb-ui/hooks";
import { Button } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { Check, Copy } from "lucide-react";

export interface CodeBlockProps {
  code: string;
  /** Accessible name for the scrollable code region. */
  label?: string;
  className?: string;
}

export function CodeBlock({ code, label = "Code example", className }: CodeBlockProps) {
  const { copied, copy } = useCopyToClipboard();
  const text = code.trim();

  return (
    // Code reads left to right on right-to-left pages too, copy button included.
    <div dir="ltr" className={cn("relative rounded-lg border bg-muted", className)}>
      <pre
        // Scrollable regions must be reachable by keyboard (WCAG 2.1.1).
        // eslint-disable-next-line jsx-a11y-x/no-noninteractive-tabindex
        tabIndex={0}
        role="region"
        aria-label={label}
        className="max-h-[28rem] overflow-auto p-4 pe-14 font-mono text-[13px] leading-relaxed text-foreground outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        <code>{text}</code>
      </pre>
      <Button
        variant="ghost"
        size="icon-sm"
        className="absolute end-2 top-2 bg-muted"
        aria-label={copied ? "Copied" : "Copy code"}
        onClick={() => void copy(text)}
      >
        {copied ? <Check /> : <Copy />}
      </Button>
      <span role="status" className="sr-only">
        {copied ? "Code copied to clipboard" : ""}
      </span>
    </div>
  );
}

export function InlineCode({ children }: { children: React.ReactNode }) {
  return (
    <code
      dir="ltr"
      className="rounded-sm bg-muted px-1.5 py-0.5 font-mono text-[0.875em] text-foreground"
    >
      {children}
    </code>
  );
}
