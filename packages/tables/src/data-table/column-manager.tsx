"use client";

import {
  Button,
  Checkbox,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  IconButton,
} from "@tibeb-ui/ui";
import { ArrowDown, ArrowUp } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

export interface ColumnManagerColumn {
  id: string;
  title: string;
  visible: boolean;
  canHide: boolean;
}

export interface ColumnManagerLabels {
  title: string;
  description: string;
  moveUp: (column: string) => string;
  moveDown: (column: string) => string;
  moved: (column: string, position: number, total: number) => string;
  shown: (column: string) => string;
  hidden: (column: string) => string;
  reset: string;
  resetDone: string;
  done: string;
}

export const defaultColumnManagerLabels: ColumnManagerLabels = {
  title: "Columns",
  description: "Choose the columns to show and their order.",
  moveUp: (column) => `Move ${column} up`,
  moveDown: (column) => `Move ${column} down`,
  moved: (column, position, total) => `${column} moved to position ${position} of ${total}.`,
  shown: (column) => `${column} shown.`,
  hidden: (column) => `${column} hidden.`,
  reset: "Reset columns",
  resetDone: "Columns reset to the default order.",
  done: "Done",
};

interface ColumnManagerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  columns: ColumnManagerColumn[];
  onMove: (id: string, offset: number) => void;
  onVisibleChange: (id: string, visible: boolean) => void;
  onReset: () => void;
  isDefault: boolean;
  labels: ColumnManagerLabels;
}

/**
 * Show, hide and reorder columns with buttons, so it works with a keyboard, switch access or a
 * screen reader. Each change is announced, and focus stays with the column that moved.
 */
export function ColumnManagerDialog({
  open,
  onOpenChange,
  columns,
  onMove,
  onVisibleChange,
  onReset,
  isDefault,
  labels,
}: ColumnManagerDialogProps) {
  const id = useId();
  const [announcement, setAnnouncement] = useState("");
  const list = useRef<HTMLOListElement>(null);
  const pendingFocus = useRef<{ id: string; direction: "up" | "down" } | null>(null);

  // Moving re-renders the list in a new order, which drops focus. Put it back on the same
  // column's button, or on the other arrow once the column reaches an end of the list.
  useEffect(() => {
    const pending = pendingFocus.current;
    if (!pending) return;
    pendingFocus.current = null;
    const button = (direction: "up" | "down") =>
      list.current?.querySelector<HTMLButtonElement>(
        `[data-move="${direction}"][data-column="${CSS.escape(pending.id)}"]`,
      );
    const preferred = button(pending.direction);
    (preferred && !preferred.disabled
      ? preferred
      : button(pending.direction === "up" ? "down" : "up")
    )?.focus();
  }, [columns]);

  const move = (column: ColumnManagerColumn, index: number, offset: number) => {
    pendingFocus.current = { id: column.id, direction: offset < 0 ? "up" : "down" };
    onMove(column.id, offset);
    setAnnouncement(labels.moved(column.title, index + offset + 1, columns.length));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="sm">
        <DialogHeader>
          <DialogTitle>{labels.title}</DialogTitle>
          <DialogDescription>{labels.description}</DialogDescription>
        </DialogHeader>
        <ol
          ref={list}
          className="grid max-h-[min(24rem,60vh)] gap-0.5 overflow-y-auto rounded-lg border p-1"
        >
          {columns.map((column, index) => {
            const checkboxId = `${id}-${column.id}`;
            return (
              <li
                key={column.id}
                className="flex items-center gap-3 rounded-md py-1 ps-2.5 pe-1 hover:bg-muted/60"
              >
                <Checkbox
                  id={checkboxId}
                  checked={column.visible}
                  disabled={!column.canHide}
                  onCheckedChange={(checked) => {
                    onVisibleChange(column.id, checked === true);
                    setAnnouncement(
                      checked === true ? labels.shown(column.title) : labels.hidden(column.title),
                    );
                  }}
                />
                <label htmlFor={checkboxId} className="min-w-0 flex-1 truncate text-sm">
                  {column.title}
                </label>
                <div className="flex items-center gap-0.5">
                  <IconButton
                    data-move="up"
                    data-column={column.id}
                    variant="ghost"
                    size="sm"
                    label={labels.moveUp(column.title)}
                    disabled={index === 0}
                    onClick={() => move(column, index, -1)}
                  >
                    <ArrowUp />
                  </IconButton>
                  <IconButton
                    data-move="down"
                    data-column={column.id}
                    variant="ghost"
                    size="sm"
                    label={labels.moveDown(column.title)}
                    disabled={index === columns.length - 1}
                    onClick={() => move(column, index, 1)}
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
        <DialogFooter className="sm:justify-between">
          <Button
            variant="ghost"
            disabled={isDefault}
            onClick={() => {
              onReset();
              setAnnouncement(labels.resetDone);
            }}
          >
            {labels.reset}
          </Button>
          <DialogClose asChild>
            <Button>{labels.done}</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
