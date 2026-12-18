import { Skeleton } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { lazy, Suspense, use, type ComponentType } from "react";
import { CodeBlock } from "./code-block.js";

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

function ExampleBody({ name, className }: ExampleProps) {
  const Component = components.get(name) as ComponentType;
  const source = use(loadSource(name));
  return (
    <>
      <div
        className={cn(
          "flex min-h-40 flex-wrap items-center justify-center gap-3 bg-background p-6 sm:p-10",
          className,
        )}
      >
        <Component />
      </div>
      <CodeBlock
        code={source}
        label={`Source for ${name}`}
        className="rounded-none border-0 border-t"
      />
    </>
  );
}

function ExampleFallback() {
  return (
    <div data-example-loading="" aria-busy="true" className="grid min-h-40 gap-3 p-6 sm:p-10">
      <span className="sr-only">Loading example…</span>
      <Skeleton className="h-9 w-40 justify-self-center" />
      <Skeleton className="h-24 w-full" />
    </div>
  );
}
