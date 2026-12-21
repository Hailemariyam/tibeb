import { useCopyToClipboard } from "@tibeb-ui/hooks";
import { Button, Skeleton } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { Check, Terminal } from "lucide-react";
import { lazy, Suspense, use, useId, useState, type ComponentType } from "react";
import { CodeBlock } from "./code-block.js";
import { installCommand, isInstallable } from "./registry-command.js";

// Every file in src/examples is both rendered and shown as source, so the code on the page is
// exactly the code that produced the preview. Both load on demand, with the page that uses them.
const componentLoaders = import.meta.glob<{ default: ComponentType }>("../examples/**/*.tsx");
const sourceLoaders = import.meta.glob<string>("../examples/**/*.tsx", {
  query: "?raw",
  import: "default",
});

function key(path: string): string {
  return path.replace("../examples/", "").replace(/\.tsx$/, "");
}

const components = new Map(
  Object.entries(componentLoaders).map(([path, load]) => [key(path), lazy(load)]),
);
const sources = new Map(Object.entries(sourceLoaders).map(([path, load]) => [key(path), load]));

// `use()` needs the same promise on every render, so each source is requested once.
const sourceRequests = new Map<string, Promise<string>>();
function loadSource(name: string): Promise<string> {
  let request = sourceRequests.get(name);
  if (!request) {
    request = sources.get(name)?.() ?? Promise.resolve("");
    sourceRequests.set(name, request);
  }
  return request;
}

export interface ExampleProps {
  /** Path below src/examples without the extension, e.g. "button/variants". */
  name: string;
  /** Classes for the preview area. */
  className?: string;
}

export function Example({ name, className }: ExampleProps) {
  if (!components.has(name)) throw new Error(`Unknown example "${name}"`);
  return (
    <figure className="overflow-clip rounded-xl border">
      <Suspense fallback={<ExampleFallback />}>
        <ExampleBody name={name} className={className} />
      </Suspense>
      <figcaption className="sr-only">Live example and source for {name}</figcaption>
    </figure>
  );
}

/** Sources up to this many lines are shown in full; longer ones start collapsed. */
const COLLAPSE_AFTER_LINES = 10;
/** Lines rendered behind the fade while collapsed; the rest renders when expanded. */
const COLLAPSED_LINES = 6;

function ExampleBody({ name, className }: ExampleProps) {
  const Component = components.get(name) as ComponentType;
  const source = use(loadSource(name)).trim();
  const lines = source.split("\n");
  const collapsible = lines.length > COLLAPSE_AFTER_LINES;
  const [expanded, setExpanded] = useState(false);
  const codeId = useId();
  const collapsed = collapsible && !expanded;

  return (
    <>
      <div
        className={cn(
          "flex min-h-72 flex-wrap items-center justify-center gap-3 bg-background p-6 sm:p-10",
          className,
        )}
      >
        <Component />
      </div>
      <ExampleToolbar name={name} installable={isInstallable(source)} />
      <div className="relative">
        <div id={codeId} inert={collapsed} className={cn(collapsed && "max-h-36 overflow-hidden")}>
          <CodeBlock
            code={collapsed ? lines.slice(0, COLLAPSED_LINES).join("\n") : source}
            label={`Source for ${name}`}
            className="rounded-none"
            preClassName={cn(collapsed ? "overflow-hidden" : "max-h-[32rem]")}
            hideCopy={collapsed}
          />
        </div>
        {collapsible ? (
          <div
            className={cn(
              "flex justify-center",
              collapsed
                ? "absolute inset-x-0 bottom-0 h-24 items-end bg-linear-to-t from-code from-25% to-transparent pb-4"
                : "border-t border-border/60 bg-code py-2",
            )}
          >
            <Button
              variant="outline"
              size="sm"
              aria-expanded={expanded}
              aria-controls={codeId}
              onClick={() => setExpanded((open) => !open)}
            >
              {expanded ? "Hide code" : "View code"}
            </Button>
          </div>
        ) : null}
      </div>
    </>
  );
}

/**
 * The example's file name and a button that copies the shadcn CLI command installing it, so any
 * example drops into a project with `npx shadcn add`, dependencies and stylesheets included.
 */
function ExampleToolbar({ name, installable }: { name: string; installable: boolean }) {
  const { copied, copy } = useCopyToClipboard();
  const command = installCommand(name);
  return (
    <div className="flex min-h-10 items-center justify-between gap-3 border-y bg-muted/40 ps-4 pe-2">
      <span className="truncate font-mono text-xs text-muted-foreground">
        {name.split("/").pop()}.tsx
      </span>
      {installable ? (
        <Button
          variant="ghost"
          size="xs"
          className="shrink-0 text-muted-foreground hover:text-foreground"
          title={command}
          onClick={() => void copy(command)}
        >
          {copied ? <Check aria-hidden="true" /> : <Terminal aria-hidden="true" />}
          {copied ? "Copied" : "Copy install command"}
        </Button>
      ) : null}
      <span aria-live="polite" className="sr-only">
        {copied ? "Install command copied" : ""}
      </span>
    </div>
  );
}

function ExampleFallback() {
  return (
    <div data-example-loading="" aria-busy="true" className="grid min-h-72 gap-3 p-6 sm:p-10">
      <span className="sr-only">Loading example…</span>
      <Skeleton className="h-9 w-40 justify-self-center" />
      <Skeleton className="h-24 w-full" />
    </div>
  );
}
