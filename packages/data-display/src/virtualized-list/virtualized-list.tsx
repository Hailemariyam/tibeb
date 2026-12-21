"use client";

import { Spinner } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { useVirtualizer } from "@tanstack/react-virtual";
import {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type Key,
  type ReactNode,
  type Ref,
} from "react";

export interface VirtualizedListHandle {
  /** Scrolls an item into view, e.g. after a search. */
  scrollToIndex: (index: number, options?: { align?: "start" | "center" | "end" | "auto" }) => void;
}

export interface VirtualizedListLabels {
  /** The row shown while more items load. */
  loadingMore: string;
  /** Announced after more items arrive: "20 more loaded, 60 of 1,000 shown". */
  loaded: (added: number, shown: number, total: number | undefined) => string;
}

const defaultLabels: VirtualizedListLabels = {
  loadingMore: "Loading more…",
  loaded: (added, shown, total) =>
    `${added.toLocaleString()} more loaded, ${shown.toLocaleString()}${
      total === undefined ? "" : ` of ${total.toLocaleString()}`
    } shown`,
};

export interface VirtualizedListProps<T> {
  items: readonly T[];
  renderItem: (item: T, index: number) => ReactNode;
  /** A stable key per item. Defaults to the index; pass ids when items can move. */
  getItemKey?: (item: T, index: number) => Key;
  /** Names the list for assistive technology: "Transactions". */
  "aria-label": string;
  /** Height of the scroll box: pixels or any CSS length. Defaults to 384. */
  height?: number | string;
  /** Expected item height in pixels. Items are measured as they render. Defaults to 56. */
  estimateSize?: number;
  /** Space between items in pixels. */
  gap?: number;
  /** Items rendered beyond each edge, for smooth scrolling. Defaults to 6. */
  overscan?: number;
  /** The full count when only part is loaded, read to screen readers as the list size. */
  totalCount?: number;
  /** Called when the user nears the end, to load the next page. */
  onEndReached?: () => void;
  /** More items can be loaded. */
  hasMore?: boolean;
  /** The next page is loading: shows a loading row. */
  loadingMore?: boolean;
  /** How many items before the end `onEndReached` fires. Defaults to 5. */
  endReachedThreshold?: number;
  /** Shown when there are no items. */
  emptyState?: ReactNode;
  labels?: Partial<VirtualizedListLabels>;
  listRef?: Ref<VirtualizedListHandle>;
  className?: string;
  /** Classes for each item's wrapper. */
  itemClassName?: string;
}

/**
 * A long list that stays fast: only the items in view are in the page, so ten thousand
 * transactions scroll like ten. Items can differ in height; each is measured as it renders.
 * Pass `onEndReached` and `hasMore` for infinite loading.
 *
 * The scroll box is focusable so keyboard users can scroll it with the arrow keys. Screen
 * readers hear the list's full size and each item's position, though only nearby items exist
 * in the page, so in-page search (Ctrl+F) finds only those: offer a search field for long lists.
 *
 * @example
 * <VirtualizedList
 *   aria-label="Transactions"
 *   items={transactions}
 *   getItemKey={(t) => t.id}
 *   renderItem={(t) => <TransactionRow transaction={t} />}
 * />
 */
export function VirtualizedList<T>({
  items,
  renderItem,
  getItemKey,
  "aria-label": ariaLabel,
  height = 384,
  estimateSize = 56,
  gap = 0,
  overscan = 6,
  totalCount,
  onEndReached,
  hasMore = false,
  loadingMore = false,
  endReachedThreshold = 5,
  emptyState,
  labels: labelsProp,
  listRef,
  className,
  itemClassName,
}: VirtualizedListProps<T>) {
  const labels = { ...defaultLabels, ...labelsProp };
  const scrollRef = useRef<HTMLDivElement>(null);
  // The virtualizer returns new functions on every render, so this component is not memoized.
  // eslint-disable-next-line react-hooks/incompatible-library
  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => estimateSize,
    getItemKey: (index) => {
      const item = items[index];
      return getItemKey && item !== undefined ? getItemKey(item, index) : index;
    },
    overscan,
    gap,
    initialRect: { width: 0, height: typeof height === "number" ? height : 384 },
  });

  useImperativeHandle(
    listRef,
    () => ({
      scrollToIndex: (index, options) => virtualizer.scrollToIndex(index, options),
    }),
    [virtualizer],
  );

  const virtualItems = virtualizer.getVirtualItems();
  const lastIndex = virtualItems.at(-1)?.index ?? -1;

  useEffect(() => {
    if (!hasMore || loadingMore || items.length === 0) return;
    if (lastIndex >= items.length - 1 - endReachedThreshold) onEndReached?.();
  }, [lastIndex, items.length, hasMore, loadingMore, endReachedThreshold, onEndReached]);

  // Announce new pages once they arrive, not every scroll.
  const [announcement, setAnnouncement] = useState("");
  const [previousCount, setPreviousCount] = useState(items.length);
  if (items.length !== previousCount) {
    setPreviousCount(items.length);
    setAnnouncement(
      items.length > previousCount && previousCount > 0
        ? labels.loaded(items.length - previousCount, items.length, totalCount)
        : "",
    );
  }

  const setSize = totalCount ?? (hasMore ? -1 : items.length);

  return (
    <div data-slot="virtualized-list" className={cn("relative w-full", className)}>
      <div
        ref={scrollRef}
        role="region"
        aria-label={ariaLabel}
        // The scroll box takes focus so keyboard users can scroll it (WCAG 2.1.1).
        // eslint-disable-next-line jsx-a11y-x/no-noninteractive-tabindex -- focusable scroll region
        tabIndex={0}
        className={cn(
          "overflow-auto overscroll-contain rounded-md border bg-surface text-surface-foreground",
          "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
        )}
        style={{ height }}
      >
        {items.length === 0 && !loadingMore ? (
          <div className="grid h-full place-items-center p-6 text-center text-sm text-muted-foreground">
            {emptyState}
          </div>
        ) : (
          <div
            role="list"
            className="relative w-full"
            style={{ height: virtualizer.getTotalSize() }}
          >
            {virtualItems.map((virtualItem) => {
              const item = items[virtualItem.index];
              if (item === undefined) return null;
              return (
                <div
                  key={virtualItem.key}
                  ref={virtualizer.measureElement}
                  role="listitem"
                  data-index={virtualItem.index}
                  aria-setsize={setSize}
                  aria-posinset={virtualItem.index + 1}
                  className={cn("absolute inset-x-0 top-0", itemClassName)}
                  style={{ transform: `translateY(${virtualItem.start}px)` }}
                >
                  {renderItem(item, virtualItem.index)}
                </div>
              );
            })}
          </div>
        )}
        {loadingMore ? (
          <div className="flex items-center justify-center gap-2 py-3 text-sm text-muted-foreground">
            <Spinner size="sm" decorative />
            {labels.loadingMore}
          </div>
        ) : null}
      </div>
      <span role="status" className="sr-only">
        {announcement}
      </span>
    </div>
  );
}
