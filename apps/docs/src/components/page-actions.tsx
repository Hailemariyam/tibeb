import { toast } from "@tibeb-ui/feedback";
import { useCopyToClipboard } from "@tibeb-ui/hooks";
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@tibeb-ui/ui";
import { Check, ChevronDown, Copy, FileText, MessageCircle, Sparkles } from "lucide-react";
import { useRef } from "react";
import { usePath } from "../router.js";

/** Where the build writes a page's Markdown (see plugins/page-meta.ts), relative to the site. */
function markdownPath(path: string): string {
  return `md${path}.md`;
}

/**
 * "Copy page" and a menu to read the page as Markdown or ask an assistant about it, like the
 * page actions on shadcn/ui. The Markdown is generated from the page source at build time.
 */
export function PageActions() {
  const path = usePath();
  const { copied, copy } = useCopyToClipboard();
  const markdown = useRef<{ path: string; text: Promise<string> } | null>(null);
  const relative = markdownPath(path);
  const absolute = new URL(relative, document.baseURI).href;
  const prompt = `Read ${absolute} so I can ask questions about this TIBEB documentation page.`;

  // Safari only lets a click write to the clipboard if nothing slow happens first, so the text
  // is requested as soon as the pointer or focus reaches the button.
  function load(): Promise<string> {
    if (markdown.current?.path !== path) {
      const text = fetch(relative).then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.text();
      });
      text.catch(() => {
        markdown.current = null;
      });
      markdown.current = { path, text };
    }
    return markdown.current.text;
  }

  async function copyPage() {
    try {
      await copy(await load());
    } catch {
      toast.error("Could not copy the page", {
        description: "Open it as Markdown from the menu and copy it from there.",
      });
    }
  }

  return (
    <div role="group" aria-label="Page actions" className="flex shrink-0">
      <Button
        variant="secondary"
        size="sm"
        className="rounded-e-none"
        onPointerEnter={() => void load().catch(() => undefined)}
        onFocus={() => void load().catch(() => undefined)}
        onClick={() => void copyPage()}
      >
        {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        {copied ? "Copied" : "Copy page"}
      </Button>
      <span aria-live="polite" className="sr-only">
        {copied ? "Page copied as Markdown" : ""}
      </span>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="secondary"
            size="icon-sm"
            aria-label="More page actions"
            className="rounded-s-none border-s border-s-background/80"
          >
            <ChevronDown aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-52">
          <DropdownMenuItem asChild>
            <a href={relative} target="_blank" rel="noreferrer">
              <FileText aria-hidden="true" />
              View as Markdown
            </a>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <a
              href={`https://claude.ai/new?q=${encodeURIComponent(prompt)}`}
              target="_blank"
              rel="noreferrer"
            >
              <Sparkles aria-hidden="true" />
              Open in Claude
            </a>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <a
              href={`https://chatgpt.com/?hints=search&q=${encodeURIComponent(prompt)}`}
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle aria-hidden="true" />
              Open in ChatGPT
            </a>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
