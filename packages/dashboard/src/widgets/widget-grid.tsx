"use client";

import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@tibeb-ui/overlays";
import { Button, IconButton, Switch } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { ArrowDown, ArrowUp, LayoutGrid, RotateCcw, Settings2 } from "lucide-react";
import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import type { DashboardWidgetDefinition, WidgetSize } from "../config/types.js";
import { useOptionalDashboard } from "../shell/context.js";
import type { WidgetLayoutController } from "./use-widget-layout.js";

const sizeClasses: Record<WidgetSize, string> = {
  sm: "",
  md: "@xl/widgets:col-span-2",
  lg: "@xl/widgets:col-span-2 @4xl/widgets:col-span-3",
  full: "@xl/widgets:col-span-2 @4xl/widgets:col-span-4",
};

export interface WidgetGridProps extends Omit<ComponentProps<"div">, "children"> {
  controller: WidgetLayoutController;
  /** Renders a widget, usually a `DashboardWidget`. */
  renderWidget: (widget: DashboardWidgetDefinition) => ReactNode;
  /** Shown when every widget is hidden. */
  empty?: ReactNode;
}

/**
 * Lays out the visible widgets in order on a responsive grid: one column when narrow, two in a
 * medium space and four when wide, each widget spanning the columns its `size` asks for. It
 * measures its own width, so it fits beside a sidebar or in a panel.
 */
export function WidgetGrid({
  controller,
  renderWidget,
  empty,
  className,
  ...props
}: WidgetGridProps) {
  const widgets = controller.visibleWidgets;
  return (
    <div data-slot="widget-grid" className={cn("@container/widgets", className)} {...props}>
      {widgets.length === 0 ? (
        <div className="grid justify-items-center gap-2 rounded-xl border border-dashed px-4 py-12 text-center text-sm text-muted-foreground">
          <LayoutGrid aria-hidden="true" className="size-6" />
          {empty ?? "All widgets are hidden. Use Customize to show them again."}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 @xl/widgets:grid-cols-2 @4xl/widgets:grid-cols-4">
          {widgets.map((widget) => (
            <div
              key={widget.id}
              data-widget={widget.id}
              data-size={widget.size}
              // A grid cell, so the widget stretches to the height of its row.
              className={cn("grid min-w-0", sizeClasses[widget.size])}
            >
              {renderWidget(widget)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export interface WidgetCustomizerLabels {
  trigger: string;
  title: string;
  description: string;
  moveUp: (title: string) => string;
  moveDown: (title: string) => string;
  moved: (title: string, position: number, total: number) => string;
  shown: (title: string) => string;
  hidden: (title: string) => string;
  reset: string;
  resetDone: string;
  done: string;
}

const defaultLabels: WidgetCustomizerLabels = {
  trigger: "Customize",
  title: "Customize dashboard",
  description: "Choose the widgets to show and their order.",
  moveUp: (title) => `Move ${title} up`,
  moveDown: (title) => `Move ${title} down`,
  moved: (title, position, total) => `${title} moved to position ${position} of ${total}.`,
  shown: (title) => `${title} shown.`,
  hidden: (title) => `${title} hidden.`,
  reset: "Reset to default",
  resetDone: "Dashboard reset to the default layout.",
  done: "Done",
};

export interface WidgetCustomizerProps {
  controller: WidgetLayoutController;
  labels?: Partial<WidgetCustomizerLabels>;
  className?: string;
}

/**
 * A "Customize" button that opens a panel for showing, hiding and reordering widgets. Every
 * change is announced, and moving a widget keeps focus on the button you pressed.
 */
export function WidgetCustomizer({
  controller,
  labels: labelsProp,
  className,
}: WidgetCustomizerProps) {
  const labels = { ...defaultLabels, ...labelsProp };
  const dashboard = useOptionalDashboard();
  const baseId = useId();
  const [announcement, setAnnouncement] = useState("");
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const pendingFocus = useRef<{ id: string; direction: "up" | "down" } | null>(null);
  const { widgets } = controller;

  // Reordering moves the row in the DOM, which drops focus; put it back on the same control, or
  // on the other arrow once the widget reaches an end of the list.
  useEffect(() => {
    const pending = pendingFocus.current;
    if (!pending) return;
    pendingFocus.current = null;
    const index = controller.layout.order.indexOf(pending.id);
    const atEnd =
      pending.direction === "up" ? index === 0 : index === controller.layout.order.length - 1;
    const direction = atEnd ? (pending.direction === "up" ? "down" : "up") : pending.direction;
    buttons.current.get(`${pending.id}:${direction}`)?.focus();
  }, [controller.layout]);

  const move = (widget: DashboardWidgetDefinition, direction: "up" | "down") => {
    const index = widgets.findIndex((item) => item.id === widget.id);
    const target = direction === "up" ? index - 1 : index + 1;
    pendingFocus.current = { id: widget.id, direction };
    controller.move(widget.id, direction === "up" ? -1 : 1);
    setAnnouncement(labels.moved(widget.title, target + 1, widgets.length));
  };

  const register = (key: string) => (element: HTMLButtonElement | null) => {
    if (element) buttons.current.set(key, element);
    else buttons.current.delete(key);
  };

  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant="outline" startIcon={<Settings2 />} className={className}>
          {labels.trigger}
        </Button>
      </DrawerTrigger>
      <DrawerContent side="end" size="sm" container={dashboard?.portalContainer}>
        <DrawerHeader>
          <DrawerTitle>{labels.title}</DrawerTitle>
          <DrawerDescription>{labels.description}</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <ol className="grid gap-2">
            {widgets.map((widget, index) => {
              const switchId = `${baseId}-${widget.id}`;
              return (
                <li key={widget.id} className="flex items-center gap-3 rounded-lg border p-3">
                  <Switch
                    id={switchId}
                    checked={controller.isVisible(widget.id)}
                    onCheckedChange={(visible) => {
                      controller.setVisible(widget.id, visible);
                      setAnnouncement(
                        visible ? labels.shown(widget.title) : labels.hidden(widget.title),
                      );
                    }}
                  />
                  <label htmlFor={switchId} className="grid min-w-0 flex-1 gap-0.5">
                    <span className="truncate text-sm font-medium">{widget.title}</span>
                    {widget.description ? (
                      <span className="text-xs text-muted-foreground">{widget.description}</span>
                    ) : null}
                  </label>
                  <div className="flex shrink-0 gap-1">
                    <IconButton
                      ref={register(`${widget.id}:up`)}
                      size="sm"
                      label={labels.moveUp(widget.title)}
                      disabled={index === 0}
                      onClick={() => move(widget, "up")}
                    >
                      <ArrowUp />
                    </IconButton>
                    <IconButton
                      ref={register(`${widget.id}:down`)}
                      size="sm"
                      label={labels.moveDown(widget.title)}
                      disabled={index === widgets.length - 1}
                      onClick={() => move(widget, "down")}
                    >
                      <ArrowDown />
                    </IconButton>
                  </div>
                </li>
              );
            })}
          </ol>
          <p role="status" className="sr-only">
            {announcement}
          </p>
        </DrawerBody>
        <DrawerFooter>
          <Button
            variant="ghost"
            startIcon={<RotateCcw />}
            disabled={controller.isDefault}
            onClick={() => {
              controller.reset();
              setAnnouncement(labels.resetDone);
            }}
          >
            {labels.reset}
          </Button>
          <DrawerClose asChild>
            <Button>{labels.done}</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
