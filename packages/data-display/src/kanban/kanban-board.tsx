"use client";

import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  type Over,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useSound } from "@tibeb-ui/sound";
import {
  Badge,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  IconButton,
} from "@tibeb-ui/ui";
import { cn, formatNumber } from "@tibeb-ui/utils";
import { ArrowDown, ArrowRightLeft, ArrowUp, GripVertical } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { columnItems, moveKanbanItem, type KanbanItemBase } from "./move.js";

export interface KanbanColumn {
  id: string;
  title: string;
  /** Work-in-progress limit. The count turns to a warning past it. */
  limit?: number;
}

export interface KanbanMove {
  itemId: string;
  from: string;
  to: string;
  /** Position in the target column, from 0. */
  index: number;
}

export interface KanbanLabels {
  /** Drag handle. Defaults to "Drag Loan LA-2041". */
  dragHandle?: (item: string) => string;
  /** Menu button with the keyboard and touch alternative to dragging. Defaults to "Move Loan LA-2041". */
  moveMenu?: (item: string) => string;
  moveUp?: string;
  moveDown?: string;
  /** Menu heading above the columns. Defaults to "Move to". */
  moveTo?: string;
  /** Name of a column's card list. Defaults to "Review, 3 cards". */
  columnList?: (column: string, count: number, limit?: number) => string;
  overLimit?: string;
  empty?: string;
  /** Read when a drag handle gets focus. */
  instructions?: string;
  pickedUp?: (item: string, column: string, position: number, total: number) => string;
  movedOver?: (item: string, column: string, position: number, total: number) => string;
  dropped?: (item: string, column: string, position: number, total: number) => string;
  cancelled?: (item: string, column: string) => string;
}

export interface KanbanBoardProps<TItem extends KanbanItemBase> {
  /** Name of the board, e.g. "Loan applications". */
  label: string;
  columns: KanbanColumn[];
  /** Cards in display order; each names its column. */
  items: TItem[];
  /** Called with the reordered cards after a drop or a move from the menu. */
  onItemsChange: (items: TItem[], move: KanbanMove) => void;
  /** A short, unique name for a card, used in announcements and button names. */
  getItemLabel: (item: TItem) => string;
  /** The card's content. Keep interactive elements to links and buttons. */
  renderItem: (item: TItem) => ReactNode;
  /** Content under a column's cards, such as an "Add card" button. */
  renderColumnFooter?: (column: KanbanColumn) => ReactNode;
  locale?: string;
  labels?: KanbanLabels;
  className?: string;
}

const COLUMN_PREFIX = "kanban-column:";

/**
 * A board of cards in columns. Cards move by dragging with a pointer, by keyboard from the drag
 * handle (Space to pick up, arrow keys to move, Space to drop, Escape to cancel), or from each
 * card's Move menu. Every move is announced to screen readers.
 *
 * @example
 * <KanbanBoard
 *   label="Loan applications"
 *   columns={stages}
 *   items={applications}
 *   onItemsChange={setApplications}
 *   getItemLabel={(loan) => loan.reference}
 *   renderItem={(loan) => <LoanCard loan={loan} />}
 * />
 */
export function KanbanBoard<TItem extends KanbanItemBase>({
  label,
  columns,
  items,
  onItemsChange,
  getItemLabel,
  renderItem,
  renderColumnFooter,
  locale,
  labels,
  className,
}: KanbanBoardProps<TItem>) {
  const id = useId();
  const { play } = useSound();
  const [draft, setDraft] = useState<TItem[] | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const draftRef = useRef<TItem[] | null>(null);
  const startColumnRef = useRef<string | null>(null);
  // Where the last drop landed. dnd-kit announces the drop after the board has handled it.
  const dropRef = useRef<{
    itemId: string;
    columnId: string;
    position: number;
    total: number;
  } | null>(null);
  const focusAfterMove = useRef<string | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const current = draft ?? items;

  const count = (value: number) => formatNumber(value, { locale });
  const text = {
    columnList:
      labels?.columnList ??
      ((column: string, total: number, limit?: number) =>
        `${column}, ${count(total)} ${total === 1 ? "card" : "cards"}${
          limit === undefined ? "" : `, limit ${count(limit)}`
        }`),
    pickedUp:
      labels?.pickedUp ??
      ((item: string, column: string, position: number, total: number) =>
        `Picked up ${item}. It is in ${column}, position ${count(position)} of ${count(total)}.`),
    movedOver:
      labels?.movedOver ??
      ((item: string, column: string, position: number, total: number) =>
        `${item} moved to ${column}, position ${count(position)} of ${count(total)}.`),
    dropped:
      labels?.dropped ??
      ((item: string, column: string, position: number, total: number) =>
        `Dropped ${item} in ${column}, position ${count(position)} of ${count(total)}.`),
    cancelled:
      labels?.cancelled ??
      ((item: string, column: string) => `Move cancelled. ${item} is back in ${column}.`),
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const columnTitle = (columnId: string) =>
    columns.find((column) => column.id === columnId)?.title ?? columnId;
  const itemLabel = (itemId: UniqueIdentifier) => {
    const item = (draftRef.current ?? items).find((entry) => entry.id === String(itemId));
    return item ? getItemLabel(item) : String(itemId);
  };
  /** Where a card is: its column, 1-based position and the column's card count. */
  const locate = (list: TItem[], itemId: string) => {
    const item = list.find((entry) => entry.id === itemId);
    if (!item) return null;
    const column = columnItems(list, item.columnId);
    return {
      item,
      columnId: item.columnId,
      position: column.indexOf(item) + 1,
      total: column.length,
    };
  };
  const overColumn = (over: Over | null): string | null => {
    if (!over) return null;
    const overId = String(over.id);
    if (overId.startsWith(COLUMN_PREFIX)) return overId.slice(COLUMN_PREFIX.length);
    return (draftRef.current ?? items).find((entry) => entry.id === overId)?.columnId ?? null;
  };

  const announcements: Announcements = {
    onDragStart({ active }) {
      const where = locate(items, String(active.id));
      if (!where) return undefined;
      return text.pickedUp(
        getItemLabel(where.item),
        columnTitle(where.columnId),
        where.position,
        where.total,
      );
    },
    onDragOver({ active, over }) {
      // Over itself: nothing moved yet, so keep the pick-up message.
      if (!over || over.id === active.id) return undefined;
      const list = draftRef.current ?? items;
      const columnId = overColumn(over);
      if (!columnId) return undefined;
      const column = columnItems(list, columnId);
      const overIndex = column.findIndex((entry) => entry.id === String(over?.id));
      const position = overIndex === -1 ? column.length : overIndex + 1;
      return text.movedOver(itemLabel(active.id), columnTitle(columnId), position, column.length);
    },
    onDragEnd({ active }) {
      const drop = dropRef.current;
      const where =
        drop && drop.itemId === String(active.id) ? drop : locate(items, String(active.id));
      if (!where) return undefined;
      return text.dropped(
        itemLabel(active.id),
        columnTitle(where.columnId),
        where.position,
        where.total,
      );
    },
    onDragCancel({ active }) {
      return text.cancelled(itemLabel(active.id), columnTitle(startColumnRef.current ?? ""));
    },
  };

  function updateDraft(next: TItem[] | null) {
    draftRef.current = next;
    setDraft(next);
  }

  function handleDragStart({ active }: DragStartEvent) {
    const itemId = String(active.id);
    startColumnRef.current = items.find((entry) => entry.id === itemId)?.columnId ?? null;
    setActiveId(itemId);
    updateDraft(items);
    play("tap");
  }

  function handleDragOver({ active, over }: DragOverEvent) {
    const list = draftRef.current ?? items;
    const itemId = String(active.id);
    const item = list.find((entry) => entry.id === itemId);
    const columnId = overColumn(over);
    if (!item || !columnId || columnId === item.columnId) return;
    const target = columnItems(list, columnId);
    const overIndex = target.findIndex((entry) => entry.id === String(over?.id));
    updateDraft(
      moveKanbanItem(list, itemId, columnId, overIndex === -1 ? target.length : overIndex),
    );
  }

  function commit(next: TItem[], itemId: string, from: string) {
    const where = locate(next, itemId);
    if (!where) return;
    const before = locate(items, itemId);
    if (before && before.columnId === where.columnId && before.position === where.position) return;
    onItemsChange(next, { itemId, from, to: where.columnId, index: where.position - 1 });
    const limit = columns.find((column) => column.id === where.columnId)?.limit;
    play(limit !== undefined && where.total > limit ? "warning" : "select");
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    const list = draftRef.current ?? items;
    const itemId = String(active.id);
    const from = startColumnRef.current;
    const item = list.find((entry) => entry.id === itemId);
    setActiveId(null);
    if (!over || !item || from === null) {
      updateDraft(null);
      return;
    }
    let next = list;
    const columnId = overColumn(over);
    if (columnId === item.columnId && String(over.id) !== itemId) {
      const column = columnItems(list, columnId);
      const overIndex = column.findIndex((entry) => entry.id === String(over.id));
      if (overIndex !== -1) next = moveKanbanItem(list, itemId, columnId, overIndex);
    }
    const where = locate(next, itemId);
    dropRef.current = where && {
      itemId,
      columnId: where.columnId,
      position: where.position,
      total: where.total,
    };
    commit(next, itemId, from);
    updateDraft(null);
  }

  function handleDragCancel() {
    setActiveId(null);
    updateDraft(null);
    play("close");
  }

  function moveFromMenu(item: TItem, columnId: string, index: number) {
    const next = moveKanbanItem(items, item.id, columnId, index);
    const where = locate(next, item.id);
    if (!where) return;
    focusAfterMove.current = item.id;
    commit(next, item.id, item.columnId);
    setAnnouncement(
      text.movedOver(getItemLabel(item), columnTitle(where.columnId), where.position, where.total),
    );
  }

  // A card moved from its menu remounts in its new place: give focus back to its menu button.
  useEffect(() => {
    const itemId = focusAfterMove.current;
    if (!itemId) return;
    focusAfterMove.current = null;
    // After the menu's own focus restore, which runs on a timeout when it closes.
    const timer = window.setTimeout(() => {
      const card = [
        ...(boardRef.current?.querySelectorAll<HTMLElement>("[data-kanban-item]") ?? []),
      ].find((node) => node.dataset.kanbanItem === itemId);
      card?.querySelector<HTMLElement>('[data-slot="kanban-move-menu"]')?.focus();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [items]);

  const activeItem = activeId ? current.find((entry) => entry.id === activeId) : undefined;

  return (
    <DndContext
      id={id}
      sensors={sensors}
      collisionDetection={closestCorners}
      accessibility={{
        announcements,
        screenReaderInstructions: {
          draggable:
            labels?.instructions ??
            "To move a card, press Space or Enter on its drag handle, use the arrow keys to move it, then press Space or Enter to drop it. Press Escape to cancel. Or use the card's Move menu.",
        },
      }}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      {/* Focusable so keyboard users can scroll a wide board sideways. */}
      <div
        ref={boardRef}
        role="region"
        aria-label={label}
        // eslint-disable-next-line jsx-a11y-x/no-noninteractive-tabindex
        tabIndex={0}
        data-slot="kanban-board"
        className={cn(
          "flex min-w-0 snap-x gap-4 overflow-x-auto rounded-lg pb-2 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
          className,
        )}
      >
        {columns.map((column) => (
          <KanbanColumnView
            key={column.id}
            column={column}
            items={columnItems(current, column.id)}
            columns={columns}
            listLabel={text.columnList}
            labels={labels}
            locale={locale}
            getItemLabel={getItemLabel}
            renderItem={renderItem}
            renderFooter={renderColumnFooter}
            onMove={moveFromMenu}
          />
        ))}
      </div>
      <DragOverlay>
        {activeItem ? (
          // Padded like a card's content, which sits between the drag handle and the Move button.
          <div className="rounded-lg border bg-surface py-3 ps-8.5 pe-10.5 text-sm text-surface-foreground shadow-xl ring-2 ring-ring/40 motion-safe:rotate-1">
            {renderItem(activeItem)}
          </div>
        ) : null}
      </DragOverlay>
      <p role="status" aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </DndContext>
  );
}

interface ColumnViewProps<TItem extends KanbanItemBase> {
  column: KanbanColumn;
  items: TItem[];
  columns: KanbanColumn[];
  listLabel: (column: string, count: number, limit?: number) => string;
  labels?: KanbanLabels;
  locale?: string;
  getItemLabel: (item: TItem) => string;
  renderItem: (item: TItem) => ReactNode;
  renderFooter?: (column: KanbanColumn) => ReactNode;
  onMove: (item: TItem, columnId: string, index: number) => void;
}

function KanbanColumnView<TItem extends KanbanItemBase>({
  column,
  items,
  columns,
  listLabel,
  labels,
  locale,
  getItemLabel,
  renderItem,
  renderFooter,
  onMove,
}: ColumnViewProps<TItem>) {
  const headingId = useId();
  const { setNodeRef, isOver } = useDroppable({ id: `${COLUMN_PREFIX}${column.id}` });
  const overLimit = column.limit !== undefined && items.length > column.limit;
  const count = (value: number) => formatNumber(value, { locale });

  return (
    <section
      aria-labelledby={headingId}
      data-slot="kanban-column"
      data-column={column.id}
      className="flex w-72 shrink-0 snap-start flex-col gap-2 rounded-xl border bg-muted/50 p-2"
    >
      <header className="flex min-h-8 items-center gap-2 px-1.5">
        <h3 id={headingId} className="text-sm font-semibold text-foreground">
          {column.title}
        </h3>
        <Badge
          tone={overLimit ? "warning" : "neutral"}
          appearance="soft"
          size="sm"
          aria-hidden="true"
          className="tabular-nums"
        >
          {column.limit === undefined
            ? count(items.length)
            : `${count(items.length)} / ${count(column.limit)}`}
        </Badge>
        {overLimit ? (
          <span className="text-xs font-medium text-warning-emphasis">
            {labels?.overLimit ?? "Over limit"}
          </span>
        ) : null}
      </header>
      <SortableContext
        id={column.id}
        items={items.map((item) => item.id)}
        strategy={verticalListSortingStrategy}
      >
        <ul
          ref={setNodeRef}
          aria-label={listLabel(column.title, items.length, column.limit)}
          className={cn(
            "grid min-h-24 flex-1 content-start gap-2 rounded-lg transition-colors motion-reduce:transition-none",
            // The column a dragged card would land in.
            isOver &&
              "bg-primary-soft/60 outline-2 outline-offset-2 outline-primary/30 outline-dashed",
          )}
        >
          {items.map((item, index) => (
            <KanbanCard
              key={item.id}
              item={item}
              index={index}
              total={items.length}
              column={column}
              columns={columns}
              labels={labels}
              label={getItemLabel(item)}
              onMove={onMove}
            >
              {renderItem(item)}
            </KanbanCard>
          ))}
          {items.length === 0 ? (
            <li className="flex min-h-20 items-center justify-center rounded-lg border border-dashed bg-surface/40 text-xs text-muted-foreground">
              {labels?.empty ?? "No cards"}
            </li>
          ) : null}
        </ul>
      </SortableContext>
      {renderFooter ? renderFooter(column) : null}
    </section>
  );
}

interface CardProps<TItem extends KanbanItemBase> {
  item: TItem;
  index: number;
  total: number;
  column: KanbanColumn;
  columns: KanbanColumn[];
  labels?: KanbanLabels;
  label: string;
  onMove: (item: TItem, columnId: string, index: number) => void;
  children: ReactNode;
}

function KanbanCard<TItem extends KanbanItemBase>({
  item,
  index,
  total,
  column,
  columns,
  labels,
  label,
  onMove,
  children,
}: CardProps<TItem>) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  return (
    <li
      ref={setNodeRef}
      data-kanban-item={item.id}
      data-dragging={isDragging || undefined}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(
        "group/kanban-card flex items-start gap-1 rounded-lg border bg-surface p-3 text-sm text-surface-foreground shadow-xs",
        "transition-[border-color,box-shadow] duration-150 hover:border-ring/40 motion-reduce:transition-none",
        isDragging && "border-dashed opacity-50 shadow-none",
      )}
    >
      <button
        ref={setActivatorNodeRef}
        type="button"
        {...attributes}
        {...listeners}
        aria-label={labels?.dragHandle?.(label) ?? `Drag ${label}`}
        className="-ms-1.5 -mt-1 flex h-7 w-6 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-muted-foreground/70 outline-none hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring active:cursor-grabbing"
      >
        <GripVertical aria-hidden="true" className="size-4" />
      </button>
      <div className="min-w-0 flex-1">{children}</div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <IconButton
            size="sm"
            variant="ghost"
            label={labels?.moveMenu?.(label) ?? `Move ${label}`}
            data-slot="kanban-move-menu"
            // Quiet until the card is hovered or focused; always shown on touch screens.
            className={cn(
              "-me-1.5 -mt-1 shrink-0 text-muted-foreground transition-opacity motion-reduce:transition-none",
              "opacity-0 group-hover/kanban-card:opacity-100 group-focus-within/kanban-card:opacity-100 aria-expanded:opacity-100 pointer-coarse:opacity-100",
            )}
          >
            <ArrowRightLeft />
          </IconButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-44">
          <DropdownMenuItem
            disabled={index === 0}
            onSelect={() => onMove(item, column.id, index - 1)}
          >
            <ArrowUp aria-hidden="true" />
            {labels?.moveUp ?? "Move up"}
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={index === total - 1}
            onSelect={() => onMove(item, column.id, index + 1)}
          >
            <ArrowDown aria-hidden="true" />
            {labels?.moveDown ?? "Move down"}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuLabel>{labels?.moveTo ?? "Move to"}</DropdownMenuLabel>
          {columns
            .filter((option) => option.id !== column.id)
            .map((option) => (
              <DropdownMenuItem
                key={option.id}
                onSelect={() => onMove(item, option.id, Number.POSITIVE_INFINITY)}
              >
                {option.title}
              </DropdownMenuItem>
            ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </li>
  );
}
