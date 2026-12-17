import type { AccessCheck } from "./access.js";
import { matchHref } from "./paths.js";
import type { DashboardNavGroup, DashboardNavItem } from "./types.js";

export interface FilterNavigationOptions {
  /** Keep items marked `hidden`, for breadcrumbs and active route detection. Defaults to false. */
  includeHidden?: boolean;
}

/** Whether filtering kept every item unchanged, so the original array can be reused. */
function unchanged(filtered: readonly DashboardNavItem[], original: readonly DashboardNavItem[]) {
  return (
    filtered.length === original.length && filtered.every((item, index) => item === original[index])
  );
}

function filterItems(
  items: readonly DashboardNavItem[],
  can: AccessCheck,
  includeHidden: boolean,
): DashboardNavItem[] {
  const result: DashboardNavItem[] = [];
  for (const item of items) {
    if ((item.hidden && !includeHidden) || !can(item)) continue;
    const children = filterItems(item.items, can, includeHidden);
    // A heading without a page of its own disappears with its last visible child.
    if (!item.href && children.length === 0) continue;
    result.push(unchanged(children, item.items) ? item : { ...item, items: children });
  }
  return result;
}

/**
 * The navigation a user should see: items and groups they lack access to are removed, along with
 * headings left without children. Hiding is presentation only; authorize on the server too.
 */
export function filterNavigation(
  navigation: readonly DashboardNavGroup[],
  can: AccessCheck,
  options: FilterNavigationOptions = {},
): DashboardNavGroup[] {
  const includeHidden = options.includeHidden ?? false;
  const result: DashboardNavGroup[] = [];
  for (const group of navigation) {
    if ((group.hidden && !includeHidden) || !can(group)) continue;
    const items = filterItems(group.items, can, includeHidden);
    if (items.length === 0) continue;
    result.push(unchanged(items, group.items) ? group : { ...group, items });
  }
  return result;
}

/** Where the current page sits in the navigation. */
export interface ActiveTrail {
  group: DashboardNavGroup;
  /** From the top-level item down to the active item, which is last. */
  items: readonly DashboardNavItem[];
}

/**
 * Finds the item for the current path and its ancestors. The closest match wins: `/loans/new`
 * beats `/loans`, and on a tie the deeper item wins, so a parent and its first child can share
 * an href.
 */
export function findActiveTrail(
  navigation: readonly DashboardNavGroup[],
  currentPath: string,
): ActiveTrail | null {
  let best: { score: number; depth: number; trail: ActiveTrail } | null = null;
  const visit = (
    group: DashboardNavGroup,
    items: readonly DashboardNavItem[],
    parents: DashboardNavItem[],
  ) => {
    for (const item of items) {
      const chain = [...parents, item];
      if (item.href) {
        const score = matchHref(item.href, currentPath, item.exact);
        if (
          score >= 0 &&
          (!best || score > best.score || (score === best.score && chain.length > best.depth))
        ) {
          best = { score, depth: chain.length, trail: { group, items: chain } };
        }
      }
      visit(group, item.items, chain);
    }
  };
  for (const group of navigation) visit(group, group.items, []);
  return (best as { trail: ActiveTrail } | null)?.trail ?? null;
}

/** A navigable item with the sections above it, for search and command palettes. */
export interface FlatNavItem {
  item: DashboardNavItem & { href: string };
  group: DashboardNavGroup;
  parents: readonly DashboardNavItem[];
}

/** Every item with an href, in navigation order. */
export function flattenNavigation(navigation: readonly DashboardNavGroup[]): FlatNavItem[] {
  const result: FlatNavItem[] = [];
  const visit = (
    group: DashboardNavGroup,
    items: readonly DashboardNavItem[],
    parents: DashboardNavItem[],
  ) => {
    for (const item of items) {
      if (item.href)
        result.push({ item: item as DashboardNavItem & { href: string }, group, parents });
      visit(group, item.items, [...parents, item]);
    }
  };
  for (const group of navigation) visit(group, group.items, []);
  return result;
}

/** The href an item leads to: its own, or its first descendant's. */
export function itemHref(item: DashboardNavItem): string | undefined {
  if (item.href) return item.href;
  for (const child of item.items) {
    const href = itemHref(child);
    if (href) return href;
  }
  return undefined;
}

/** Every top-level item across the groups, for the horizontal and topbar layouts. */
export function topLevelItems(navigation: readonly DashboardNavGroup[]): DashboardNavItem[] {
  return navigation.flatMap((group) => group.items);
}
