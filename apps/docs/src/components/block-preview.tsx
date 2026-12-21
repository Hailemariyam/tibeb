import { Tabs, TabsContent, TabsList, TabsTrigger } from "@tibeb-ui/navigation";
import {
  Skeleton,
  ToggleGroup,
  ToggleGroupItem,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { Code2, Eye, Monitor, Smartphone, Tablet } from "lucide-react";
import {
  Suspense,
  use,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentType,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { CodeBlock } from "./code-block.js";
import { CopyCodeButton, InstallCommandButton } from "./copy-code-button.js";
import { exampleRegistry } from "./example-registry.js";
import { isInstallable } from "./registry-command.js";

const blocks = exampleRegistry(
  import.meta.glob<{ default: ComponentType }>("../examples/blocks/*.tsx"),
  import.meta.glob<string>("../examples/blocks/*.tsx", { query: "?raw", import: "default" }),
);

const viewports = [
  { id: "desktop", label: "Desktop", width: 1280, icon: Monitor },
  { id: "tablet", label: "Tablet", width: 768, icon: Tablet },
  { id: "phone", label: "Phone", width: 390, icon: Smartphone },
] as const;

type ViewportId = (typeof viewports)[number]["id"];

/** The narrowest and widest preview, in CSS pixels. */
const MIN_WIDTH = 320;
const MAX_WIDTH = 1440;
/** Width of the resize handle beside the preview. */
const HANDLE_WIDTH = 16;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function slug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export interface BlockPreviewProps {
  /** Example path below src/examples, e.g. "blocks/hero-centered". */
  name: string;
  /** The block's name: a level 2 heading, listed under "On this page". */
  title: string;
  /** One or two sentences on what the block is for. */
  description?: ReactNode;
}

/**
 * A block shown the way it will ship: a live preview you can switch to Desktop, Tablet or Phone
 * width or resize by dragging (or with arrow keys on the handle), its source, and buttons that copy
 * the source or the shadcn command that installs it.
 *
 * Blocks lay themselves out with container queries on their own section, so the preview needs no
 * iframe: the block reacts to the width of the frame it sits in. A width wider than the page
 * column is laid out at full size and scaled down to fit, so Desktop shows the real desktop layout.
 */
export function BlockPreview({ name, title, description }: BlockPreviewProps) {
  if (!blocks.has(name)) throw new Error(`Unknown block example "${name}"`);
  const id = slug(title);
  return (
    <section aria-labelledby={id} className="space-y-5">
      <div className="space-y-2">
        <h2
          id={id}
          data-toc=""
          className="scroll-m-24 text-xl font-semibold tracking-tight sm:text-2xl"
        >
          {title}
        </h2>
        {description ? (
          <div className="max-w-content leading-7 text-muted-foreground">{description}</div>
        ) : null}
      </div>
      <figure className="m-0 min-w-0">
        <Suspense fallback={<BlockPreviewFallback />}>
          <BlockPreviewBody name={name} title={title} />
        </Suspense>
        <figcaption className="sr-only">Live example and source of the {title} block</figcaption>
      </figure>
    </section>
  );
}

function BlockPreviewBody({ name, title }: { name: string; title: string }) {
  const source = use(blocks.source(name));
  const file = `${name.split("/").pop()}.tsx`;
  const [tab, setTab] = useState("preview");
  // null until the reader picks a width: then the default follows the space available.
  const [chosenWidth, setChosenWidth] = useState<number | null>(null);
  const [available, setAvailable] = useState(0);
  const width =
    chosenWidth ??
    (available >= viewports[1].width
      ? viewports[0].width
      : clamp(available, MIN_WIDTH, viewports[2].width));
  const scale = available > 0 && width > available ? available / width : 1;
  const viewport = viewports.find((item) => item.width === width)?.id ?? "";

  return (
    <Tabs variant="segmented" value={tab} onValueChange={setTab} className="gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <TabsList aria-label={`${title} block`}>
          <TabsTrigger value="preview">
            <Eye aria-hidden="true" />
            Preview
          </TabsTrigger>
          <TabsTrigger value="code">
            <Code2 aria-hidden="true" />
            Code
          </TabsTrigger>
        </TabsList>
        <div className="ms-auto flex flex-wrap items-center justify-end gap-2">
          {tab === "preview" ? (
            <>
              <span
                aria-hidden="true"
                className="px-1 font-mono text-xs text-muted-foreground tabular-nums"
              >
                {width}px{scale < 1 ? ` · ${Math.round(scale * 100)}%` : ""}
              </span>
              <ToggleGroup
                type="single"
                variant="outline"
                size="sm"
                aria-label="Preview width"
                value={viewport}
                onValueChange={(next: string) => {
                  const preset = viewports.find((item) => item.id === (next as ViewportId));
                  if (preset) setChosenWidth(preset.width);
                }}
              >
                {viewports.map((item) => (
                  <Tooltip key={item.id}>
                    <TooltipTrigger asChild>
                      <ToggleGroupItem
                        value={item.id}
                        aria-label={`${item.label}, ${item.width} pixels`}
                      >
                        <item.icon aria-hidden="true" />
                      </ToggleGroupItem>
                    </TooltipTrigger>
                    <TooltipContent>
                      {item.label} · {item.width}px
                    </TooltipContent>
                  </Tooltip>
                ))}
              </ToggleGroup>
            </>
          ) : null}
          {isInstallable(source) ? (
            <InstallCommandButton name={name} labelClassName="max-sm:sr-only" />
          ) : null}
          <CopyCodeButton code={source} />
        </div>
      </div>
      <TabsContent value="preview">
        <PreviewStage
          name={name}
          title={title}
          width={width}
          scale={scale}
          onAvailableChange={setAvailable}
          onWidthChange={setChosenWidth}
        />
      </TabsContent>
      <TabsContent value="code">
        <CodeBlock
          code={source}
          title={file}
          label={`Source of the ${title} block`}
          className="border"
          preClassName="max-h-[36rem]"
          hideCopy
        />
      </TabsContent>
    </Tabs>
  );
}

interface PreviewStageProps {
  name: string;
  title: string;
  width: number;
  scale: number;
  onAvailableChange: (width: number) => void;
  onWidthChange: (width: number) => void;
}

function PreviewStage({
  name,
  title,
  width,
  scale,
  onAvailableChange,
  onWidthChange,
}: PreviewStageProps) {
  const Block = blocks.components.get(name) as ComponentType;
  const frameId = useId();
  const stageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ edge: number; rtl: boolean; max: number } | null>(null);
  const [contentHeight, setContentHeight] = useState(0);
  const [resizing, setResizing] = useState(false);

  // The width the frame can take: the stage minus the handle.
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = () => onAvailableChange(Math.max(0, stage.clientWidth - HANDLE_WIDTH));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [onAvailableChange]);

  // A scaled block still takes its full-size height in layout, so the frame is sized by hand.
  useLayoutEffect(() => {
    const content = contentRef.current;
    if (!content) return;
    const measure = () => setContentHeight(content.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  const isRtl = () => !!stageRef.current && getComputedStyle(stageRef.current).direction === "rtl";

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const rtl = isRtl();
    // Dragging works at full size: the block follows the pointer one pixel for one pixel.
    drag.current = {
      edge: rtl ? rect.right - 1 : rect.left + 1,
      rtl,
      max: Math.max(MIN_WIDTH, stageRef.current.clientWidth - HANDLE_WIDTH),
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    event.preventDefault();
    setResizing(true);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (!current) return;
    const offset = current.rtl ? current.edge - event.clientX : event.clientX - current.edge;
    onWidthChange(clamp(Math.round(offset - HANDLE_WIDTH / 2), MIN_WIDTH, current.max));
  };

  const endDrag = () => {
    drag.current = null;
    setResizing(false);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 50 : 10;
    const forward = isRtl() ? -1 : 1;
    const moves: Record<string, number> = {
      ArrowRight: step * forward,
      ArrowLeft: -step * forward,
      ArrowUp: step,
      ArrowDown: -step,
      PageUp: 100,
      PageDown: -100,
      Home: MIN_WIDTH - width,
      End: MAX_WIDTH - width,
    };
    const move = moves[event.key];
    if (move === undefined) return;
    event.preventDefault();
    onWidthChange(clamp(width + move, MIN_WIDTH, MAX_WIDTH));
  };

  const shown = Math.round(width * scale);
  const percent = Math.round(scale * 100);

  return (
    <div
      ref={stageRef}
      className={cn(
        "flex items-stretch overflow-hidden rounded-xl border",
        // A dotted ground marks the space the preview does not use.
        "bg-muted/40 bg-[radial-gradient(circle,var(--color-border)_1px,transparent_1.5px)] bg-size-[14px_14px]",
        resizing && "cursor-ew-resize select-none",
      )}
    >
      <div
        id={frameId}
        role="group"
        aria-label={`${title} preview, ${width} pixels wide`}
        className="relative shrink-0 overflow-hidden border-e bg-background"
        style={{
          width: shown,
          height: scale < 1 && contentHeight ? contentHeight * scale : undefined,
        }}
      >
        <div
          ref={contentRef}
          // Blocks lay out from their own width with container queries, so a frame this wide
          // shows exactly what a window this wide shows.
          // The scale origin follows the frame, which starts at the right on right-to-left pages.
          className={cn("origin-top-left rtl:origin-top-right", resizing && "pointer-events-none")}
          style={{ width, transform: scale < 1 ? `scale(${scale})` : undefined }}
        >
          <Block />
        </div>
      </div>
      {/* A focusable separator is the ARIA window splitter: it takes arrow keys and the pointer. */}
      {/* eslint-disable-next-line jsx-a11y-x/no-noninteractive-element-interactions */}
      <div
        role="separator"
        // eslint-disable-next-line jsx-a11y-x/no-noninteractive-tabindex
        tabIndex={0}
        aria-label="Resize preview"
        aria-controls={frameId}
        aria-orientation="vertical"
        aria-valuemin={MIN_WIDTH}
        aria-valuemax={MAX_WIDTH}
        aria-valuenow={width}
        aria-valuetext={`${width} pixels${scale < 1 ? `, shown at ${percent}%` : ""}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
        onKeyDown={onKeyDown}
        className={cn(
          "group/handle flex shrink-0 cursor-ew-resize touch-none justify-center bg-surface",
          "transition-colors duration-150 hover:bg-muted motion-reduce:transition-none",
          "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
        )}
        style={{ width: HANDLE_WIDTH }}
      >
        <span
          aria-hidden="true"
          className={cn(
            "sticky top-[calc(50vh-1.25rem)] h-10 self-center w-1 rounded-full bg-border",
            "transition-colors duration-150 group-hover/handle:bg-muted-foreground motion-reduce:transition-none",
            resizing && "bg-muted-foreground",
          )}
        />
      </div>
    </div>
  );
}

function BlockPreviewFallback() {
  return (
    <div data-example-loading="" aria-busy="true" className="grid gap-3">
      <span className="sr-only">Loading block…</span>
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-9 w-44" />
        <Skeleton className="h-9 w-56" />
      </div>
      <Skeleton className="h-96 w-full rounded-xl" />
    </div>
  );
}
