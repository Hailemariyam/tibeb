"use client";

import { useControllableState } from "@tibeb-ui/hooks";
import { useSound } from "@tibeb-ui/sound";
import { cn } from "@tibeb-ui/utils";
import { Check, ChevronRight, LoaderCircle, Minus } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";

export interface TreeNode {
  /** Unique in the whole tree. */
  id: string;
  label: string;
  /** Muted text after the label, such as a count or size. */
  description?: string;
  /** An icon before the label. Decorative: the label names the node. */
  icon?: ReactNode;
  disabled?: boolean;
  children?: TreeNode[];
  /** Marks a node whose children come from `loadChildren`. */
  hasChildren?: boolean;
}

export type TreeSelectionMode = "none" | "single" | "multiple";

export interface TreeViewLabels {
  /** Announced while children load: "Loading Contracts…". */
  loading: (label: string) => string;
  /** Announced when children fail to load. */
  loadError: (label: string) => string;
}

const defaultLabels: TreeViewLabels = {
  loading: (label) => `Loading ${label}…`,
  loadError: (label) => `${label} could not load. Try expanding it again.`,
};

export interface TreeViewProps {
  nodes: TreeNode[];
  /**
   * `single` selects one node, `multiple` shows checkboxes whose state rolls up to parents,
   * `none` only expands and activates. Defaults to `single`.
   */
  selectionMode?: TreeSelectionMode;
  /**
   * Selected node ids. In `multiple` mode these are the checked leaves; a parent shows checked
   * when all its leaves are and mixed when some are.
   */
  selectedIds?: string[];
  defaultSelectedIds?: string[];
  onSelectedIdsChange?: (ids: string[]) => void;
  expandedIds?: string[];
  defaultExpandedIds?: string[];
  onExpandedIdsChange?: (ids: string[]) => void;
  /** Called on Enter or double click, to open a node. */
  onAction?: (node: TreeNode) => void;
  /** Loads the children of a node marked `hasChildren` the first time it expands. */
  loadChildren?: (node: TreeNode) => Promise<TreeNode[]>;
  /** Renders a node's label. Keep it text-like: the row is the interactive element. */
  renderLabel?: (node: TreeNode) => ReactNode;
  labels?: Partial<TreeViewLabels>;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  className?: string;
}

interface VisibleNode {
  node: TreeNode;
  level: number;
  parentId: string | null;
  setSize: number;
  position: number;
}

/** Ids of the selectable leaves under a node, or the node itself when it is a leaf. */
function leafIds(node: TreeNode, childrenOf: (node: TreeNode) => TreeNode[] | undefined): string[] {
  if (node.disabled) return [];
  const children = childrenOf(node);
  if (!children || children.length === 0) return [node.id];
  return children.flatMap((child) => leafIds(child, childrenOf));
}

/**
 * A hierarchy users expand and collapse: folders, an account chart, an org structure. It
 * follows the WAI-ARIA tree pattern: one Tab stop, Up and Down move, Right expands or moves to
 * the first child, Left collapses or moves to the parent, Home and End jump, typing a name
 * jumps to it, and `*` expands all siblings. Space selects; Enter selects and runs `onAction`.
 *
 * @example
 * <TreeView aria-label="Documents" nodes={folders} defaultExpandedIds={["loans"]} />
 */
export function TreeView({
  nodes,
  selectionMode = "single",
  selectedIds,
  defaultSelectedIds = [],
  onSelectedIdsChange,
  expandedIds,
  defaultExpandedIds = [],
  onExpandedIdsChange,
  onAction,
  loadChildren,
  renderLabel,
  labels: labelsProp,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  className,
}: TreeViewProps) {
  const labels = { ...defaultLabels, ...labelsProp };
  const [selected, setSelected] = useControllableState({
    value: selectedIds,
    defaultValue: defaultSelectedIds,
    onChange: onSelectedIdsChange,
  });
  const [expanded, setExpanded] = useControllableState({
    value: expandedIds,
    defaultValue: defaultExpandedIds,
    onChange: onExpandedIdsChange,
  });
  const [loaded, setLoaded] = useState(() => new Map<string, TreeNode[]>());
  const [loading, setLoading] = useState<ReadonlySet<string>>(() => new Set());
  const [announcement, setAnnouncement] = useState("");
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const items = useRef(new Map<string, HTMLLIElement>());
  const pendingFocus = useRef<string | null>(null);
  const typeahead = useRef({ text: "", time: 0 });
  const { play } = useSound();

  const childrenOf = (node: TreeNode) => node.children ?? loaded.get(node.id);
  const isBranch = (node: TreeNode) =>
    (childrenOf(node)?.length ?? 0) > 0 || (node.hasChildren === true && !loaded.has(node.id));
  const expandedSet = new Set(expanded);
  const selectedSet = new Set(selected);

  // The nodes a user can see, in reading order, for keyboard movement.
  const visible: VisibleNode[] = [];
  const walk = (list: TreeNode[], level: number, parentId: string | null) => {
    for (const [index, node] of list.entries()) {
      visible.push({ node, level, parentId, setSize: list.length, position: index + 1 });
      const children = childrenOf(node);
      if (children && expandedSet.has(node.id)) walk(children, level + 1, node.id);
    }
  };
  walk(nodes, 1, null);

  const enabledVisible = visible.filter((entry) => !entry.node.disabled);
  const fallbackFocus =
    enabledVisible.find((entry) => selectedSet.has(entry.node.id))?.node.id ??
    enabledVisible[0]?.node.id ??
    null;
  const tabStop =
    focusedId && visible.some((entry) => entry.node.id === focusedId) ? focusedId : fallbackFocus;

  useEffect(() => {
    const id = pendingFocus.current;
    if (!id) return;
    const element = items.current.get(id);
    if (element) {
      pendingFocus.current = null;
      element.focus();
    }
  });

  const moveFocus = (id: string | undefined) => {
    if (!id) return;
    setFocusedId(id);
    pendingFocus.current = id;
    items.current.get(id)?.focus();
  };

  const checkState = (node: TreeNode): boolean | "mixed" => {
    const leaves = leafIds(node, childrenOf);
    if (leaves.length === 0) return selectedSet.has(node.id);
    const checked = leaves.filter((id) => selectedSet.has(id)).length;
    if (checked === 0) return false;
    return checked === leaves.length ? true : "mixed";
  };

  const select = (node: TreeNode) => {
    if (node.disabled || selectionMode === "none") return;
    play("select");
    if (selectionMode === "single") {
      setSelected([node.id]);
      return;
    }
    const leaves = leafIds(node, childrenOf);
    const next = new Set(selected);
    if (checkState(node) === true) for (const id of leaves) next.delete(id);
    else for (const id of leaves) next.add(id);
    setSelected([...next]);
  };

  const load = (node: TreeNode) => {
    if (node.children || loaded.has(node.id) || !loadChildren) return;
    setLoading((current) => new Set(current).add(node.id));
    setAnnouncement(labels.loading(node.label));
    const finish = () =>
      setLoading((current) => {
        const next = new Set(current);
        next.delete(node.id);
        return next;
      });
    loadChildren(node).then(
      (children) => {
        setLoaded((current) => new Map(current).set(node.id, children));
        finish();
        setAnnouncement("");
      },
      () => {
        finish();
        setExpanded((current) => current.filter((id) => id !== node.id));
        setAnnouncement(labels.loadError(node.label));
      },
    );
  };

  /** Expands every closed branch in `list` at once. */
  const expand = (list: TreeNode[]) => {
    const closed = list.filter((node) => isBranch(node) && !expandedSet.has(node.id));
    if (closed.length === 0) return;
    play("tap");
    setExpanded([...expanded, ...closed.map((node) => node.id)]);
    for (const node of closed) load(node);
  };

  const collapse = (node: TreeNode) => {
    if (!expandedSet.has(node.id)) return;
    play("tap");
    setExpanded(expanded.filter((id) => id !== node.id));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    const index = visible.findIndex((entry) => entry.node.id === tabStop);
    const current = visible[index];
    if (!current) return;
    const { node } = current;
    const step = (direction: 1 | -1) => {
      for (let i = index + direction; i >= 0 && i < visible.length; i += direction) {
        if (!visible[i]?.node.disabled) return visible[i]?.node.id;
      }
      return undefined;
    };
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const key =
      rtl && event.key === "ArrowLeft"
        ? "ArrowRight"
        : rtl && event.key === "ArrowRight"
          ? "ArrowLeft"
          : event.key;

    switch (key) {
      case "ArrowDown":
        moveFocus(step(1));
        break;
      case "ArrowUp":
        moveFocus(step(-1));
        break;
      case "ArrowRight":
        if (!isBranch(node)) return;
        if (expandedSet.has(node.id)) moveFocus(childrenOf(node)?.find((c) => !c.disabled)?.id);
        else expand([node]);
        break;
      case "ArrowLeft":
        if (isBranch(node) && expandedSet.has(node.id)) collapse(node);
        else moveFocus(current.parentId ?? undefined);
        break;
      case "Home":
        moveFocus(enabledVisible[0]?.node.id);
        break;
      case "End":
        moveFocus(enabledVisible.at(-1)?.node.id);
        break;
      case "Enter":
        select(node);
        onAction?.(node);
        break;
      case " ":
        select(node);
        break;
      case "*": {
        expand(
          visible
            .filter((entry) => entry.parentId === current.parentId && !entry.node.disabled)
            .map((entry) => entry.node),
        );
        break;
      }
      default: {
        if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return;
        const now = event.timeStamp;
        const buffer =
          (now - typeahead.current.time < 500 ? typeahead.current.text : "") +
          event.key.toLocaleLowerCase();
        typeahead.current = { text: buffer, time: now };
        // Search after the current node first, then wrap around.
        const order = [...visible.slice(index + 1), ...visible.slice(0, index + 1)];
        const match = order.find(
          (entry) =>
            !entry.node.disabled && entry.node.label.toLocaleLowerCase().startsWith(buffer),
        );
        moveFocus(match?.node.id);
        break;
      }
    }
    event.preventDefault();
  };

  const handleClick = (event: MouseEvent<HTMLLIElement>, node: TreeNode) => {
    if (node.disabled) return;
    setFocusedId(node.id);
    const onToggle = (event.target as Element).closest("[data-slot='tree-toggle']");
    if (onToggle || (selectionMode === "none" && isBranch(node))) {
      if (expandedSet.has(node.id)) collapse(node);
      else expand([node]);
      return;
    }
    select(node);
  };

  // The items are rendered flat, in reading order, with their level and position set, which
  // the tree pattern allows. Nesting each level inside its parent would make the parent's
  // visible text include its whole subtree.
  const renderItem = ({ node, level, setSize, position }: VisibleNode) => {
    const branch = isBranch(node);
    const open = branch && expandedSet.has(node.id);
    const isLoading = loading.has(node.id);
    const checked = selectionMode === "multiple" ? checkState(node) : undefined;
    const isSelected = selectionMode === "single" ? selectedSet.has(node.id) : undefined;
    return (
      // Keys are handled once, by the tree, for whichever item has focus.
      // eslint-disable-next-line jsx-a11y-x/click-events-have-key-events
      <li
        key={node.id}
        ref={(element) => {
          if (element) items.current.set(node.id, element);
          else items.current.delete(node.id);
        }}
        role="treeitem"
        aria-level={level}
        aria-setsize={setSize}
        aria-posinset={position}
        aria-expanded={branch ? open : undefined}
        aria-selected={isSelected}
        aria-checked={checked}
        aria-disabled={node.disabled || undefined}
        aria-busy={isLoading || undefined}
        tabIndex={node.id === tabStop ? 0 : -1}
        data-slot="tree-item"
        className={cn(
          "group/tree-item flex min-h-8 items-center gap-1.5 rounded-sm pe-2 select-none",
          "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
          "aria-selected:bg-primary-soft aria-selected:text-primary-emphasis",
          node.disabled ? "cursor-not-allowed opacity-50" : "cursor-default hover:bg-muted",
        )}
        style={{ paddingInlineStart: `calc(${level - 1} * 1.25rem + 0.25rem)` }}
        onFocus={() => setFocusedId(node.id)}
        onClick={(event) => handleClick(event, node)}
        onDoubleClick={(event) => {
          if (!node.disabled && !(event.target as Element).closest("[data-slot='tree-toggle']"))
            onAction?.(node);
        }}
      >
        <span
          data-slot="tree-toggle"
          aria-hidden="true"
          className={cn(
            "grid size-6 shrink-0 place-items-center rounded-sm text-muted-foreground",
            branch && !node.disabled && "hover:bg-accent hover:text-accent-foreground",
          )}
        >
          {isLoading ? (
            <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" />
          ) : branch ? (
            <ChevronRight
              className={cn(
                "size-4 transition-transform duration-150 motion-reduce:transition-none rtl:rotate-180",
                open && "rotate-90 rtl:rotate-90",
              )}
            />
          ) : null}
        </span>
        {checked !== undefined ? (
          <span
            aria-hidden="true"
            className={cn(
              "grid size-4 shrink-0 place-items-center rounded-sm border shadow-xs",
              checked === false
                ? "border-input bg-surface"
                : "border-primary bg-primary text-primary-foreground",
            )}
          >
            {checked === true ? (
              <Check className="size-3" strokeWidth={3} />
            ) : checked === "mixed" ? (
              <Minus className="size-3" strokeWidth={3} />
            ) : null}
          </span>
        ) : null}
        {node.icon ? (
          <span
            aria-hidden="true"
            className="flex shrink-0 text-muted-foreground group-aria-selected/tree-item:text-primary-emphasis [&_svg]:size-4"
          >
            {node.icon}
          </span>
        ) : null}
        <span className="min-w-0 flex-1 truncate py-1 text-sm">
          {renderLabel ? renderLabel(node) : node.label}
        </span>
        {node.description ? (
          // Muted text is too faint on the selected background, so it takes the row's color.
          <span className="shrink-0 text-xs text-muted-foreground tabular-nums group-aria-selected/tree-item:text-primary-emphasis">
            {node.description}
          </span>
        ) : null}
      </li>
    );
  };

  return (
    <div data-slot="tree-view" className={cn("w-full", className)}>
      <ul
        role="tree"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-multiselectable={selectionMode === "multiple" || undefined}
        className="grid gap-px"
        onKeyDown={handleKeyDown}
      >
        {visible.map(renderItem)}
      </ul>
      <span role="status" className="sr-only">
        {announcement}
      </span>
    </div>
  );
}
