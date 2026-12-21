import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Skeleton,
} from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { ArrowRight, Code2 } from "lucide-react";
import {
  Suspense,
  use,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
} from "react";
import { href } from "../router.js";
import { CodeBlock } from "./code-block.js";
import { CopyCodeButton, InstallCommandButton } from "./copy-code-button.js";
import { exampleRegistry } from "./example-registry.js";
import { isInstallable } from "./registry-command.js";

const charts = exampleRegistry(
  import.meta.glob<{ default: ComponentType }>([
    "../examples/*-chart/*.tsx",
    "../examples/charts/*.tsx",
  ]),
  import.meta.glob<string>(["../examples/*-chart/*.tsx", "../examples/charts/*.tsx"], {
    query: "?raw",
    import: "default",
  }),
);

/** A responsive grid of chart cards: one column, two once there is room for both. */
export function ChartGrid({ children }: { children: ReactNode }) {
  return (
    <div className="@container">
      <div className="grid gap-4 @3xl:grid-cols-2">{children}</div>
    </div>
  );
}

export interface ChartCardProps {
  /** Example path below src/examples, e.g. "area-chart/customers". */
  name: string;
  /** The chart's docs page, e.g. "/charts/area". */
  page: string;
  /** The link text for that page, e.g. "Area chart". */
  pageLabel: string;
  /** Span both columns, for charts with many points or controls in the header. */
  wide?: boolean;
}

/**
 * One chart in the gallery: the live chart, a link to its page, its source in a dialog, and
 * buttons that copy the source or the shadcn install command.
 */
export function ChartCard({ name, page, pageLabel, wide = false }: ChartCardProps) {
  if (!charts.has(name)) throw new Error(`Unknown chart example "${name}"`);
  return (
    <div
      data-chart-card=""
      className={cn(
        "@container/card flex min-w-0 flex-col overflow-hidden rounded-xl border bg-surface text-surface-foreground shadow-xs",
        wide && "@3xl:col-span-2",
      )}
    >
      <Suspense fallback={<ChartCardFallback />}>
        <ChartCardBody name={name} page={page} pageLabel={pageLabel} />
      </Suspense>
    </div>
  );
}

function ChartCardBody({ name, page, pageLabel }: Omit<ChartCardProps, "wide">) {
  const Chart = charts.components.get(name) as ComponentType;
  const source = use(charts.source(name));
  const bodyRef = useRef<HTMLDivElement>(null);
  // The chart names itself; the card's buttons point at that name so each one is unambiguous.
  const [heading, setHeading] = useState<{ id: string; text: string } | null>(null);

  useLayoutEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    const read = () => {
      const id = body.querySelector("[data-slot=chart]")?.getAttribute("aria-labelledby");
      const text = id ? document.getElementById(id)?.textContent : null;
      if (id && text)
        setHeading((current) =>
          current?.id === id && current.text === text ? current : { id, text },
        );
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  const file = `${name.split("/").pop()}.tsx`;
  const title = heading?.text ?? file;

  return (
    <>
      <div
        ref={bodyRef}
        className={cn(
          "flex flex-1 flex-col",
          // The card is the frame: the chart drops its own border and fills the card.
          "[&>[data-slot=chart]]:flex-1 [&>[data-slot=chart]]:rounded-none [&>[data-slot=chart]]:border-0 [&>[data-slot=chart]]:bg-transparent",
        )}
      >
        <Chart />
      </div>
      <div className="flex flex-wrap items-center gap-1 border-t bg-muted/30 px-2 py-1.5">
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="text-muted-foreground hover:text-foreground"
          endIcon={<ArrowRight className="rtl:rotate-180" />}
        >
          <a href={href(page)}>{pageLabel}</a>
        </Button>
        <div className="ms-auto flex items-center gap-1">
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                startIcon={<Code2 />}
                aria-describedby={heading?.id}
              >
                {/* Narrow cards show only the icon; the name stays for screen readers. */}
                <span className="@max-sm/card:sr-only">View code</span>
              </Button>
            </DialogTrigger>
            <DialogContent size="xl">
              <DialogHeader>
                <DialogTitle>{title}</DialogTitle>
                <DialogDescription className="font-mono text-xs">{file}</DialogDescription>
              </DialogHeader>
              <CodeBlock
                code={source}
                label={`Source of ${title}`}
                className="border"
                preClassName="max-h-[60dvh]"
              />
              {isInstallable(source) ? (
                <div className="flex justify-end">
                  <InstallCommandButton name={name} />
                </div>
              ) : null}
            </DialogContent>
          </Dialog>
          <CopyCodeButton
            code={source}
            variant="ghost"
            describedBy={heading?.id}
            labelClassName="@max-sm/card:sr-only"
          />
        </div>
      </div>
    </>
  );
}

function ChartCardFallback() {
  return (
    <div data-example-loading="" aria-busy="true" className="grid gap-4 p-card">
      <span className="sr-only">Loading chart…</span>
      <Skeleton className="h-5 w-2/3" />
      <Skeleton className="h-4 w-1/2" />
      <Skeleton className="h-56 w-full" />
    </div>
  );
}
