"use client";

import type { Orientation } from "@tibeb-ui/core";
import { useSound } from "@tibeb-ui/sound";
import { cn } from "@tibeb-ui/utils";
import { Tabs as TabsPrimitive } from "radix-ui";
import { createContext, use, type ComponentProps } from "react";

export type TabsVariant = "line" | "segmented";

interface TabsStyle {
  variant: TabsVariant;
  orientation: Orientation;
}

const TabsStyleContext = createContext<TabsStyle>({ variant: "line", orientation: "horizontal" });

export interface TabsProps extends ComponentProps<typeof TabsPrimitive.Root> {
  /** `line` underlines the active tab; `segmented` shows tabs as a pill-shaped switcher. */
  variant?: TabsVariant;
  orientation?: Orientation;
}

/**
 * Switches between panels of related content in place. Arrow keys move between tabs, and a tab
 * is shown as soon as it receives focus (set `activationMode="manual"` to require Enter).
 * Controlled with `value` + `onValueChange`, or uncontrolled with `defaultValue`.
 */
export function Tabs({
  className,
  variant = "line",
  orientation = "horizontal",
  onValueChange,
  ...props
}: TabsProps) {
  const { play } = useSound();
  return (
    <TabsStyleContext value={{ variant, orientation }}>
      <TabsPrimitive.Root
        data-slot="tabs"
        data-variant={variant}
        orientation={orientation}
        className={cn("flex gap-4", orientation === "horizontal" && "flex-col", className)}
        {...props}
        onValueChange={(value) => {
          play("select");
          onValueChange?.(value);
        }}
      />
    </TabsStyleContext>
  );
}

const listStyles: Record<TabsVariant, Record<Orientation, string>> = {
  line: {
    // An inset shadow draws the baseline inside the scroll box, so it is not clipped when the
    // list scrolls horizontally on small screens.
    horizontal:
      "flex max-w-full items-end overflow-x-auto shadow-[inset_0_-1px_0_var(--color-border)]",
    vertical: "flex flex-col items-stretch border-e",
  },
  segmented: {
    horizontal:
      "inline-flex w-fit max-w-full items-center gap-1 overflow-x-auto rounded-lg bg-muted p-[3px]",
    vertical: "flex w-fit flex-col items-stretch gap-1 rounded-lg bg-muted p-[3px]",
  },
};

/** Holds the tabs. Name it with `aria-label` when the page has more than one tab list. */
export function TabsList({ className, ...props }: ComponentProps<typeof TabsPrimitive.List>) {
  const { variant, orientation } = use(TabsStyleContext);
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn(listStyles[variant][orientation], className)}
      {...props}
    />
  );
}

const triggerStyles: Record<TabsVariant, Record<Orientation, string>> = {
  line: {
    horizontal:
      "h-control-md border-b-2 border-transparent px-3 data-[state=active]:border-primary",
    vertical:
      "-me-px justify-start border-e-2 border-transparent px-3 py-2 data-[state=active]:border-primary",
  },
  segmented: {
    horizontal:
      "rounded-md px-3 py-1.5 data-[state=active]:bg-surface data-[state=active]:text-surface-foreground data-[state=active]:shadow-sm",
    vertical:
      "justify-start rounded-md px-3 py-1.5 data-[state=active]:bg-surface data-[state=active]:text-surface-foreground data-[state=active]:shadow-sm",
  },
};

export function TabsTrigger({ className, ...props }: ComponentProps<typeof TabsPrimitive.Trigger>) {
  const { variant, orientation } = use(TabsStyleContext);
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "inline-flex shrink-0 items-center justify-center gap-2 text-sm font-medium whitespace-nowrap text-muted-foreground",
        "transition-[color,background-color,border-color,box-shadow] duration-150 motion-reduce:transition-none",
        "hover:text-foreground data-[state=active]:text-foreground",
        "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
        "disabled:pointer-events-none disabled:opacity-50",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        triggerStyles[variant][orientation],
        className,
      )}
      {...props}
    />
  );
}

/** The panel for one tab. It is focusable so keyboard users can reach content without links. */
export function TabsContent({ className, ...props }: ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn(
        "min-w-0 flex-1 rounded-sm outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
        className,
      )}
      {...props}
    />
  );
}
