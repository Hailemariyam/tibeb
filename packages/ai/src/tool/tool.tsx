"use client";

import { CodeBlock } from "@tibeb-ui/data-display";
import {
  Badge,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Spinner,
  type BadgeTone,
} from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { Check, ChevronDown, CircleAlert, Clock, Wrench } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

/** Where a tool call is: queued, running, finished, or failed. */
export type ToolStatus = "pending" | "running" | "completed" | "error";

export interface ToolLabels {
  pending?: string;
  running?: string;
  completed?: string;
  error?: string;
  input?: string;
  output?: string;
}

const defaultLabels: Required<ToolLabels> = {
  pending: "Pending",
  running: "Running",
  completed: "Completed",
  error: "Error",
  input: "Input",
  output: "Output",
};

const statusTone: Record<ToolStatus, BadgeTone> = {
  pending: "neutral",
  running: "info",
  completed: "success",
  error: "destructive",
};

export interface ToolProps extends Omit<ComponentProps<typeof Collapsible>, "children" | "title"> {
  /** The tool's name as the model called it, such as "get_export_prices". */
  name: string;
  /** A friendlier title, such as "Checked export prices". The name then shows below it. */
  title?: ReactNode;
  status: ToolStatus;
  /** The arguments, shown as formatted JSON. */
  input?: unknown;
  /** The result: objects are shown as JSON, strings as text. */
  output?: unknown;
  /** Shown instead of the output when the status is `error`. */
  errorText?: ReactNode;
  /** An icon for the tool. Defaults to a wrench. */
  icon?: ReactNode;
  /** Extra content under the output, such as a rendered result. */
  children?: ReactNode;
  labels?: ToolLabels;
}

/**
 * A card for one tool call an assistant made: its name, a status badge (pending, running,
 * completed or error, each with an icon and text, not only a color), and a collapsible panel
 * with the input and output as JSON code blocks. The header is a button announced as
 * expanded or collapsed; it is collapsed by default (`defaultOpen` to start open).
 *
 * @example
 * <Tool
 *   name="get_export_prices"
 *   title="Checked export prices"
 *   status="completed"
 *   input={{ grade: "G1", region: "Sidama" }}
 *   output={{ usdPerKg: 6.85 }}
 * />
 */
export function Tool({
  name,
  title,
  status,
  input,
  output,
  errorText,
  icon,
  children,
  labels,
  className,
  ...props
}: ToolProps) {
  const text = { ...defaultLabels, ...labels };
  const hasDetails =
    input !== undefined || output !== undefined || errorText !== undefined || children;

  return (
    <Collapsible
      data-slot="tool"
      data-status={status}
      className={cn(
        "@container/tool w-full rounded-lg border bg-surface text-sm text-surface-foreground",
        className,
      )}
      {...props}
    >
      <CollapsibleTrigger
        disabled={!hasDetails}
        data-slot="tool-trigger"
        className={cn(
          "group/tool flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-start",
          "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
          "enabled:hover:bg-muted/60 disabled:cursor-default",
        )}
      >
        <span
          aria-hidden="true"
          className="flex size-7 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground @max-xs/tool:hidden [&_svg]:size-4"
        >
          {icon ?? <Wrench />}
        </span>
        <span className="grid min-w-0 flex-1">
          <span className="truncate font-medium">{title ?? name}</span>
          {title ? (
            <span className="truncate font-mono text-xs text-muted-foreground">{name}</span>
          ) : null}
        </span>
        <Badge tone={statusTone[status]} appearance="soft" data-slot="tool-status">
          {status === "running" ? (
            <Spinner decorative size="xs" />
          ) : status === "completed" ? (
            <Check aria-hidden="true" />
          ) : status === "error" ? (
            <CircleAlert aria-hidden="true" />
          ) : (
            <Clock aria-hidden="true" />
          )}
          {/* In a narrow card the badge keeps its icon and hides the word visually. */}
          <span className="@max-xs/tool:sr-only">{text[status]}</span>
        </Badge>
        {hasDetails ? (
          <ChevronDown
            aria-hidden="true"
            className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[state=open]/tool:rotate-180 motion-reduce:transition-none"
          />
        ) : null}
      </CollapsibleTrigger>
      <CollapsibleContent data-slot="tool-content">
        <div className="grid gap-3 border-t p-3">
          {input !== undefined ? (
            <ToolSection title={text.input}>
              <CodeBlock
                language="json"
                code={toJson(input)}
                label={`${text.input} of ${name}`}
                maxHeight="14rem"
              />
            </ToolSection>
          ) : null}
          {status === "error" && errorText !== undefined ? (
            <ToolSection title={text.output}>
              <div className="rounded-md bg-destructive-soft px-3 py-2 text-destructive-emphasis">
                {errorText}
              </div>
            </ToolSection>
          ) : output !== undefined ? (
            <ToolSection title={text.output}>
              <CodeBlock
                language={typeof output === "string" ? "text" : "json"}
                code={typeof output === "string" ? output : toJson(output)}
                label={`${text.output} of ${name}`}
                maxHeight="14rem"
                wrap={typeof output === "string"}
              />
            </ToolSection>
          ) : null}
          {children}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

function ToolSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <p className="text-xs font-medium text-muted-foreground">{title}</p>
      {children}
    </div>
  );
}

function toJson(value: unknown): string {
  try {
    return JSON.stringify(value, null, 2) ?? String(value);
  } catch {
    return String(value);
  }
}
