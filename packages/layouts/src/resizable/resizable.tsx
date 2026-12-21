"use client";

import { cn } from "@tibeb-ui/utils";
import { GripHorizontal, GripVertical } from "lucide-react";
import { useCallback, useEffect, useRef, type ComponentProps, type Ref } from "react";
import {
  Group,
  Panel,
  Separator,
  useDefaultLayout,
  useParentGroup,
  type Layout,
  type LayoutChangedMeta,
  type LayoutStorage,
} from "react-resizable-panels";

export type ResizableOrientation = "horizontal" | "vertical";

export type { Layout as ResizableLayout, LayoutStorage as ResizableLayoutStorage };

/** Reads and writes `localStorage`, and keeps the layout for the visit when storage is blocked. */
const browserStorage: LayoutStorage = {
  getItem(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Private browsing or a full quota: the layout lasts until the page is closed.
    }
  },
};

function assignRef<T>(ref: Ref<T> | undefined, value: T) {
  if (typeof ref === "function") ref(value);
  else if (ref) ref.current = value;
}

export interface ResizablePanelGroupProps extends Omit<
  ComponentProps<typeof Group>,
  "orientation"
> {
  /** Panels side by side ("horizontal", the default) or stacked ("vertical"). */
  orientation?: ResizableOrientation;
  /** The same as `orientation`, under the name shadcn/ui and react-resizable-panels v3 use. */
  direction?: ResizableOrientation;
  /**
   * Remember the layout between visits under this key. Give every panel a stable `id`, since
   * the saved layout maps panel ids to sizes. `defaultLayout` (or the panels' `defaultSize`)
   * applies until something is saved.
   */
  autoSaveId?: string;
  /**
   * Where `autoSaveId` keeps the layout: any `{ getItem, setItem }`, such as `sessionStorage`
   * or a cookie wrapper for server rendering. Defaults to `localStorage`.
   */
  storage?: LayoutStorage;
}

/**
 * Lays out panels that the user can resize by dragging the handles between them, like a mail
 * client's folders, message list and reading pane. Put `ResizablePanel`s in it with a
 * `ResizableHandle` between each pair, and nest groups for grids.
 *
 * Sizes are strings in percent ("25%" or "25") or pixel and rem values ("240px", "16rem"); a
 * bare number means pixels. A horizontal group follows the reading direction, so in a
 * right-to-left scope the first panel is on the right and dragging and arrow keys still move
 * the handle the way they point. `autoSaveId` remembers the layout between visits.
 *
 * @example
 * <ResizablePanelGroup orientation="horizontal" className="rounded-lg border">
 *   <ResizablePanel id="folders" defaultSize="25%" minSize="15%">Folders</ResizablePanel>
 *   <ResizableHandle aria-label="Resize folders" />
 *   <ResizablePanel id="messages">Messages</ResizablePanel>
 * </ResizablePanelGroup>
 */
export function ResizablePanelGroup({ autoSaveId, storage, ...props }: ResizablePanelGroupProps) {
  return autoSaveId ? (
    <SavedPanelGroup saveId={autoSaveId} storage={storage ?? browserStorage} {...props} />
  ) : (
    <PanelGroup {...props} />
  );
}

type PanelGroupProps = Omit<ResizablePanelGroupProps, "autoSaveId" | "storage">;

function SavedPanelGroup({
  saveId,
  storage,
  defaultLayout,
  onLayoutChanged,
  ...props
}: PanelGroupProps & { saveId: string; storage: LayoutStorage }) {
  const saved = useDefaultLayout({ id: saveId, storage });
  const save = saved.onLayoutChanged;
  const handleLayoutChanged = useCallback(
    (layout: Layout, meta: LayoutChangedMeta) => {
      save(layout, meta);
      onLayoutChanged?.(layout, meta);
    },
    [save, onLayoutChanged],
  );
  return (
    <PanelGroup
      defaultLayout={saved.defaultLayout ?? defaultLayout}
      onLayoutChanged={handleLayoutChanged}
      {...props}
    />
  );
}

function PanelGroup({ orientation, direction, className, style, ...props }: PanelGroupProps) {
  const resolved = orientation ?? direction ?? "horizontal";
  return (
    <Group
      data-slot="resizable-panel-group"
      data-orientation={resolved}
      orientation={resolved}
      // The library sizes the group with an inline 100% width and height. Moving that to classes
      // lets a className such as `h-96` set the height.
      className={cn("h-full w-full", className)}
      style={{ height: undefined, width: undefined, ...style }}
      {...props}
    />
  );
}

export type ResizablePanelProps = ComponentProps<typeof Panel>;

/**
 * One resizable area of a `ResizablePanelGroup`. Set its size with `defaultSize`, limit it with
 * `minSize` and `maxSize`, and let it fold away with `collapsible` (Enter on the handle before
 * it collapses and expands it). `className` styles the inner element that holds the content,
 * which scrolls when the content is larger than the panel.
 *
 * @example
 * <ResizablePanel id="sidebar" defaultSize="20%" minSize="12%" collapsible>…</ResizablePanel>
 */
export function ResizablePanel(props: ResizablePanelProps) {
  return <Panel data-slot="resizable-panel" {...props} />;
}

export interface ResizableHandleProps extends ComponentProps<typeof Separator> {
  /** Show a small grip on the line, so the handle is easier to find. */
  withHandle?: boolean;
}

/**
 * The handle between two panels: a one-pixel line in the border color. Pointing at it (the
 * library widens the target to about 10px, 20px on touch screens) or dragging it shows a
 * thicker band, and `withHandle` adds a grip. It is a focusable `separator` whose
 * `aria-valuenow` is the size of the panel on its left (or above it), which `aria-controls`
 * points at. Arrow keys resize, Home and End go to the limits, Enter collapses a collapsible
 * panel, and F6 moves to the next handle. Name it with `aria-label`, such as "Resize folders".
 *
 * @example
 * <ResizableHandle withHandle aria-label="Resize message list" />
 */
export function ResizableHandle({
  withHandle = false,
  elementRef,
  className,
  children,
  "aria-controls": ariaControls,
  ...props
}: ResizableHandleProps) {
  const groupOrientation = useParentGroup()?.orientation ?? "horizontal";
  const separator = useRef<HTMLDivElement | null>(null);
  const setElement = useCallback(
    (element: HTMLDivElement | null) => {
      separator.current = element;
      if (elementRef) assignRef(elementRef, element as HTMLDivElement);
    },
    [elementRef],
  );

  // The window splitter pattern points the separator at the panel whose size it reports: the
  // one on screen to its left (or above it), which in a right-to-left group comes after it in
  // the source. The library renders its own empty aria-controls after the props, so it is set
  // here.
  useEffect(() => {
    const element = separator.current;
    if (!element) return;
    const start = (panel: Element) => {
      const rect = panel.getBoundingClientRect();
      return groupOrientation === "horizontal" ? rect.left : rect.top;
    };
    const [panel] = [element.previousElementSibling, element.nextElementSibling]
      .filter((sibling): sibling is Element => sibling?.hasAttribute("data-panel") === true)
      .sort((a, b) => start(a) - start(b));
    const controls = ariaControls ?? (panel?.id || undefined);
    if (controls) element.setAttribute("aria-controls", controls);
  });

  const Grip = groupOrientation === "horizontal" ? GripVertical : GripHorizontal;

  return (
    <Separator
      data-slot="resizable-handle"
      elementRef={setElement}
      className={cn(
        "relative flex shrink-0 items-center justify-center bg-border outline-none",
        // A vertical line between side-by-side panels, a horizontal one between stacked panels.
        "w-px aria-[orientation=horizontal]:h-px aria-[orientation=horizontal]:w-full",
        // A three-pixel band in the ring color: faint while pointed at, solid while dragged.
        "after:pointer-events-none after:absolute after:inset-y-0 after:-inset-x-px after:bg-ring after:opacity-0",
        "aria-[orientation=horizontal]:after:inset-x-0 aria-[orientation=horizontal]:after:-inset-y-px",
        "after:transition-opacity after:duration-150 motion-reduce:after:transition-none",
        "data-[separator=hover]:z-10 data-[separator=hover]:after:opacity-50 data-[separator=hover]:after:delay-100",
        "data-[separator=active]:z-10 data-[separator=active]:after:opacity-100",
        "focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-solid focus-visible:outline-ring",
        "data-[separator=disabled]:opacity-50",
        "forced-colors:bg-[CanvasText] forced-colors:after:bg-[Highlight]",
        className,
      )}
      {...props}
    >
      {withHandle ? (
        <div
          data-slot="resizable-handle-grip"
          className={cn(
            "z-10 flex shrink-0 items-center justify-center rounded-sm border border-border bg-surface text-muted-foreground shadow-xs",
            groupOrientation === "horizontal" ? "h-6 w-3.5" : "h-3.5 w-6",
          )}
        >
          <Grip aria-hidden="true" className="size-3" />
        </div>
      ) : null}
      {children}
    </Separator>
  );
}
