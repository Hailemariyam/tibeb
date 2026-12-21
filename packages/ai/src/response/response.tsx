"use client";

import { CodeBlock, toCodeBlockLanguage } from "@tibeb-ui/data-display";
import { cn } from "@tibeb-ui/utils";
import { useMemo, useRef, type ComponentProps, type ReactNode } from "react";
import { useIsScrollable } from "../internal/use-is-scrollable.js";
import { parseMarkdown, type MarkdownBlock, type MarkdownInline } from "./markdown.js";

type HeadingLevel = 2 | 3 | 4 | 5 | 6;

export interface MessageResponseProps extends Omit<ComponentProps<"div">, "children"> {
  /** The Markdown the model wrote so far. Pass the growing string while it streams. */
  children: string;
  /**
   * The HTML heading level of a `#` heading; deeper ones follow (`##` is one more), up to 6.
   * Defaults to 3, to sit under a page's `h1` and a chat's `h2`.
   */
  headingLevel?: HeadingLevel;
}

/**
 * Renders an assistant's Markdown: paragraphs, headings, **bold**, _italic_, ~~strikethrough~~,
 * `inline code`, links, bulleted and numbered lists, quotes, rules, GitHub tables, and fenced
 * code as a highlighted `CodeBlock` with a copy button.
 *
 * It is safe for untrusted text: the Markdown is parsed into a tree and rendered as React
 * elements, never as HTML. Raw HTML in the text is shown as text, and links only keep http(s),
 * mailto, tel and relative addresses (`javascript:` and `data:` links become plain text). Links
 * open in a new tab with `rel="noreferrer"`.
 *
 * It also handles text that is still streaming in: an unclosed code fence renders as code, and
 * an unfinished `**bold`, `` `code`` or `[link](…` shows formatted text instead of symbols.
 *
 * @example
 * <MessageContent>
 *   <MessageResponse>{message.text}</MessageResponse>
 * </MessageContent>
 */
export function MessageResponse({
  children,
  headingLevel = 3,
  className,
  ...props
}: MessageResponseProps) {
  const blocks = useMemo(() => parseMarkdown(children), [children]);
  return (
    <div
      data-slot="response"
      className={cn(
        "flex min-w-0 flex-col gap-4 text-sm leading-6 text-foreground [overflow-wrap:anywhere]",
        className,
      )}
      {...props}
    >
      <Blocks blocks={blocks} headingLevel={headingLevel} />
    </div>
  );
}

function Blocks({ blocks, headingLevel }: { blocks: MarkdownBlock[]; headingLevel: HeadingLevel }) {
  return blocks.map((block, index) => (
    <Block key={index} block={block} headingLevel={headingLevel} />
  ));
}

const headingClasses = [
  "text-xl font-semibold tracking-tight",
  "text-lg font-semibold tracking-tight",
  "text-base font-semibold",
  "text-sm font-semibold",
  "text-sm font-semibold",
  "text-sm font-semibold text-muted-foreground",
] as const;

function Block({ block, headingLevel }: { block: MarkdownBlock; headingLevel: HeadingLevel }) {
  switch (block.type) {
    case "paragraph":
      return (
        <p>
          <Inlines nodes={block.children} />
        </p>
      );
    case "heading": {
      const Tag = `h${Math.min(6, headingLevel + block.depth - 1)}` as "h3";
      return (
        <Tag className={cn("[&:not(:first-child)]:mt-2", headingClasses[block.depth - 1])}>
          <Inlines nodes={block.children} />
        </Tag>
      );
    }
    case "code": {
      const language = toCodeBlockLanguage(block.language);
      return (
        <CodeBlock
          code={block.value}
          language={language}
          filename={block.language}
          label={block.language ? `${block.language} code` : "Code"}
          className="w-full"
        />
      );
    }
    case "list": {
      const List = block.ordered ? "ol" : "ul";
      return (
        <List
          start={block.ordered && block.start !== 1 ? block.start : undefined}
          className={cn(
            "flex flex-col gap-1.5 ps-6 marker:text-muted-foreground",
            block.ordered ? "list-decimal" : "list-disc",
          )}
        >
          {block.items.map((item, index) => (
            <li key={index} className="ps-1">
              {item.length === 1 && item[0]?.type === "paragraph" ? (
                <Inlines nodes={item[0].children} />
              ) : (
                <div className="flex flex-col gap-2">
                  <Blocks blocks={item} headingLevel={headingLevel} />
                </div>
              )}
            </li>
          ))}
        </List>
      );
    }
    case "blockquote":
      return (
        <blockquote className="flex flex-col gap-2 border-s-2 ps-4 text-muted-foreground">
          <Blocks blocks={block.children} headingLevel={headingLevel} />
        </blockquote>
      );
    case "table":
      return <Table block={block} />;
    case "rule":
      return <hr className="border-border" />;
  }
}

const alignClasses = { start: "text-start", center: "text-center", end: "text-end" } as const;

/** Short cells stay on one line (the table scrolls instead); long ones wrap. */
function cellClasses(cell: MarkdownInline[]): string {
  return plainText(cell).length <= 32 ? "whitespace-nowrap" : "min-w-48";
}

function plainText(nodes: MarkdownInline[]): string {
  return nodes
    .map((node) =>
      node.type === "text" || node.type === "code"
        ? node.value
        : node.type === "break"
          ? " "
          : plainText(node.children),
    )
    .join("");
}

function Table({ block }: { block: Extract<MarkdownBlock, { type: "table" }> }) {
  const ref = useRef<HTMLDivElement>(null);
  const scrollable = useIsScrollable(ref);
  return (
    <div
      ref={ref}
      data-slot="response-table"
      className="w-full overflow-x-auto rounded-lg border outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      {...(scrollable ? { role: "region", "aria-label": "Table", tabIndex: 0 } : {})}
    >
      <table className="w-full border-collapse text-sm">
        <thead className="bg-muted">
          <tr>
            {block.head.map((cell, index) => (
              <th
                key={index}
                scope="col"
                className={cn(
                  "px-3 py-2 font-medium",
                  cellClasses(cell),
                  alignClasses[block.align[index] ?? "start"],
                )}
              >
                <Inlines nodes={cell} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {block.rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="border-t">
              {row.map((cell, index) => (
                <td
                  key={index}
                  className={cn(
                    "px-3 py-2 align-top tabular-nums",
                    cellClasses(cell),
                    alignClasses[block.align[index] ?? "start"],
                  )}
                >
                  <Inlines nodes={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Inlines({ nodes }: { nodes: MarkdownInline[] }): ReactNode {
  return nodes.map((node, index) => <Inline key={index} node={node} />);
}

function Inline({ node }: { node: MarkdownInline }): ReactNode {
  switch (node.type) {
    case "text":
      return node.value;
    case "break":
      return <br />;
    case "code":
      return (
        <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.8125rem]">
          {node.value}
        </code>
      );
    case "strong":
      return (
        <strong className="font-semibold">
          <Inlines nodes={node.children} />
        </strong>
      );
    case "emphasis":
      return (
        <em>
          <Inlines nodes={node.children} />
        </em>
      );
    case "delete":
      return (
        <del className="text-muted-foreground">
          <Inlines nodes={node.children} />
        </del>
      );
    case "link":
      return (
        <a
          href={node.href}
          target="_blank"
          rel="noreferrer"
          className="rounded-xs font-medium text-primary-emphasis underline decoration-primary/40 underline-offset-4 outline-none hover:decoration-current focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <Inlines nodes={node.children} />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      );
  }
}
