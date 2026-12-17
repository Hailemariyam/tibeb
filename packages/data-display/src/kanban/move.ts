export interface KanbanItemBase {
  id: string;
  /** The column the card is in. */
  columnId: string;
}

/**
 * Moves a card to a column and position, keeping every other card's order. `index` is the
 * card's position in the target column after the move; past the end means last.
 */
export function moveKanbanItem<TItem extends KanbanItemBase>(
  items: TItem[],
  itemId: string,
  columnId: string,
  index: number,
): TItem[] {
  const item = items.find((entry) => entry.id === itemId);
  if (!item) return items;
  const rest = items.filter((entry) => entry.id !== itemId);
  const moved = item.columnId === columnId ? item : { ...item, columnId };
  const column = rest.filter((entry) => entry.columnId === columnId);
  const before = column[Math.max(0, index)];
  if (before) {
    const at = rest.indexOf(before);
    return [...rest.slice(0, at), moved, ...rest.slice(at)];
  }
  const last = column[column.length - 1];
  if (last) {
    const at = rest.indexOf(last) + 1;
    return [...rest.slice(0, at), moved, ...rest.slice(at)];
  }
  return [...rest, moved];
}

/** The cards of one column, in order. */
export function columnItems<TItem extends KanbanItemBase>(
  items: TItem[],
  columnId: string,
): TItem[] {
  return items.filter((item) => item.columnId === columnId);
}
