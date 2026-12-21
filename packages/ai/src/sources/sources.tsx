"use client";

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { BookOpen, ChevronDown, ExternalLink } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { safeHref } from "../response/markdown.js";

export interface SourceItem {
  /** The page's address. Only http(s) and relative links are linked. */
  href: string;
  title: string;
  /** A short excerpt or note. */
  description?: string;
}

export interface SourcesProps extends Omit<ComponentProps<typeof Collapsible>, "children"> {
  sources: readonly SourceItem[];
  /** The trigger's text. Defaults to "Used 3 sources". */
  label?: (count: number) => ReactNode;
}

/**
 * The pages an answer drew on, collapsed under "Used 3 sources". Opening it lists each source
 * as a numbered link with its site name; links open in a new tab with `rel="noreferrer"`. The
 * trigger is a button announced as expanded or collapsed.
 *
 * @example
 * <Sources
 *   sources={[
 *     { title: "Coffee export prices, December", href: "https://example.org/prices" },
 *   ]}
 * />
 */
export function Sources({ sources, label, className, ...props }: SourcesProps) {
  const count = sources.length;
  if (count === 0) return null;
  return (
    <Collapsible data-slot="sources" className={cn("w-full text-sm", className)} {...props}>
      <CollapsibleTrigger
        data-slot="sources-trigger"
        className={cn(
          "group/sources inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground motion-reduce:transition-none",
          "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
          "[&_svg]:size-4 [&_svg]:shrink-0",
        )}
      >
        <BookOpen aria-hidden="true" />
        {label ? label(count) : `Used ${count} ${count === 1 ? "source" : "sources"}`}
        <ChevronDown
          aria-hidden="true"
          className="transition-transform duration-200 group-data-[state=open]/sources:rotate-180 motion-reduce:transition-none"
        />
      </CollapsibleTrigger>
      <CollapsibleContent data-slot="sources-content">
        <ol className="mt-2 grid gap-1 p-0.5">
          {sources.map((source, index) => (
            <li key={`${source.href}-${index}`}>
              <SourceLink source={source} number={index + 1} />
            </li>
          ))}
        </ol>
      </CollapsibleContent>
    </Collapsible>
  );
}

function SourceLink({ source, number }: { source: SourceItem; number: number }) {
  const href = safeHref(source.href);
  const site = siteName(source.href);
  const body = (
    <>
      <span
        aria-hidden="true"
        className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md bg-muted text-xs font-medium text-muted-foreground tabular-nums"
      >
        {number}
      </span>
      <span className="grid min-w-0 flex-1 gap-0.5">
        <span className="font-medium text-foreground">{source.title}</span>
        {source.description ? (
          <span className="line-clamp-2 text-muted-foreground">{source.description}</span>
        ) : null}
        {site ? <span className="truncate text-xs text-muted-foreground">{site}</span> : null}
      </span>
    </>
  );
  const classes = "flex items-start gap-2.5 rounded-md px-2 py-1.5";
  if (!href) return <div className={classes}>{body}</div>;
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      data-slot="source"
      className={cn(
        classes,
        "group/source transition-colors duration-150 hover:bg-muted motion-reduce:transition-none",
        "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-0 focus-visible:outline-ring",
      )}
    >
      {body}
      <ExternalLink
        aria-hidden="true"
        className="mt-0.5 size-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover/source:opacity-100 group-focus-visible/source:opacity-100 motion-reduce:transition-none"
      />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

function siteName(href: string): string | null {
  try {
    return new URL(href).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}
