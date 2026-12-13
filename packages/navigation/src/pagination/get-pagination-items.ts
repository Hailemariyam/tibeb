export type PaginationItem =
  { type: "page"; page: number } | { type: "ellipsis"; position: "start" | "end" };

export interface GetPaginationItemsOptions {
  /** The current page, starting at 1. */
  page: number;
  totalPages: number;
  /** Pages shown on each side of the current page. Defaults to 1. */
  siblingCount?: number;
  /** Pages always shown at the start and end. Defaults to 1. */
  boundaryCount?: number;
}

function range(start: number, end: number): number[] {
  return end < start ? [] : Array.from({ length: end - start + 1 }, (_, index) => start + index);
}

/**
 * The page numbers and ellipses to show for a pagination control. The number of items stays
 * the same as the current page moves, so the control does not shift under the pointer:
 * `getPaginationItems({ page: 5, totalPages: 10 })` → 1 … 4 5 6 … 10.
 */
export function getPaginationItems({
  page,
  totalPages,
  siblingCount = 1,
  boundaryCount = 1,
}: GetPaginationItemsOptions): PaginationItem[] {
  const total = Math.max(0, Math.floor(totalPages));
  if (total === 0) return [];
  const current = Math.min(Math.max(1, Math.floor(page)), total);
  const siblings = Math.max(0, Math.floor(siblingCount));
  const boundary = Math.max(1, Math.floor(boundaryCount));

  const startPages = range(1, Math.min(boundary, total));
  const endPages = range(Math.max(total - boundary + 1, boundary + 1), total);

  const siblingsStart = Math.max(
    Math.min(current - siblings, total - boundary - siblings * 2 - 1),
    boundary + 2,
  );
  const siblingsEnd = Math.min(
    Math.max(current + siblings, boundary + siblings * 2 + 2),
    (endPages[0] ?? total + 1) - 2,
  );

  const pages = (numbers: number[]): PaginationItem[] =>
    numbers.map((number) => ({ type: "page", page: number }));

  const items: PaginationItem[] = [...pages(startPages)];

  if (siblingsStart > boundary + 2) {
    items.push({ type: "ellipsis", position: "start" });
  } else if (boundary + 1 < total - boundary) {
    items.push({ type: "page", page: boundary + 1 });
  }

  items.push(...pages(range(siblingsStart, siblingsEnd)));

  if (siblingsEnd < total - boundary - 1) {
    items.push({ type: "ellipsis", position: "end" });
  } else if (total - boundary > boundary) {
    items.push({ type: "page", page: total - boundary });
  }

  items.push(...pages(endPages));

  // Small page counts can produce the same page twice through the branches above.
  const seen = new Set<number>();
  return items.filter((item) => {
    if (item.type === "ellipsis") return true;
    if (seen.has(item.page)) return false;
    seen.add(item.page);
    return true;
  });
}
