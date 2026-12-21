"use client";

import { useControllableState } from "@tibeb-ui/hooks";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandLoading,
  Popover,
  PopoverContent,
  PopoverTrigger,
  type PopoverContentProps,
} from "@tibeb-ui/overlays";
import { useField } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { Check, ChevronLeft, ChevronRight, ChevronsUpDown } from "lucide-react";
import { useState, type KeyboardEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { PickerTrigger, type PickerTriggerProps } from "../internal/picker-trigger.js";
import { usePickerPopover } from "../internal/use-picker-popover.js";

export interface CascadeOption {
  /** Stored in the path. Unique among its siblings. */
  value: string;
  /** Shown and searched. Unique among its siblings. */
  label: string;
  /** A second line, also searched. */
  description?: string;
  /** Extra search terms: other spellings, codes, names in other languages. */
  keywords?: string[];
  disabled?: boolean;
  children?: CascadeOption[];
  /** Marks an option whose children come from `loadChildren`. */
  hasChildren?: boolean;
}

export interface CascadingSelectLabels {
  /** The item that returns to the previous level. `parent` is null at the second level. */
  back: (parent: string | null) => string;
  /** With `changeOnSelect`: the item that chooses the open level itself. */
  chooseLevel: (label: string) => string;
  /** Read after an option that opens a level, e.g. "12 options". */
  childCount: (count: number) => string;
  /** Announced when a level opens: "Amhara, 11 options". */
  levelOpened: (label: string, count: number) => string;
  /** Announced at the first level after going back. */
  topLevel: string;
  loading: string;
  /** Shown when `loadChildren` fails. */
  loadError: string;
}

const defaultLabels: CascadingSelectLabels = {
  back: (parent) => (parent ? `Back to ${parent}` : "Back"),
  chooseLevel: (label) => `All of ${label}`,
  childCount: (count) => `${count} ${count === 1 ? "option" : "options"}`,
  levelOpened: (label, count) => `${label}, ${count} ${count === 1 ? "option" : "options"}`,
  topLevel: "First level",
  loading: "Loading…",
  loadError: "These options could not load. Go back and try again.",
};

export interface CascadingSelectProps extends Omit<
  PickerTriggerProps,
  "value" | "defaultValue" | "onChange" | "children" | "placeholder" | "name" | "icon"
> {
  options: CascadeOption[];
  /** The chosen path of values from the first level down, or `null` for none. */
  value?: string[] | null;
  defaultValue?: string[] | null;
  /** Called with the path and the options along it. */
  onValueChange?: (value: string[] | null, options: CascadeOption[]) => void;
  /** Let any level be chosen, not only the last. Each level gets an "All of …" item. */
  changeOnSelect?: boolean;
  /** Loads the children of an option marked `hasChildren`. */
  loadChildren?: (option: CascadeOption, path: string[]) => Promise<CascadeOption[]>;
  /** Joins the labels in the field. Defaults to " / ". */
  separator?: string;
  /** Renders the chosen path in the field instead of the joined labels. */
  displayValue?: (options: CascadeOption[]) => ReactNode;
  /** Shown when nothing is chosen. */
  placeholder?: string;
  /** Placeholder of the search field. Defaults to "Search all levels…". */
  searchPlaceholder?: string;
  /** Accessible name of the search field. Defaults to "Search". */
  searchLabel?: string;
  /** Shown when nothing matches the search. */
  emptyText?: ReactNode;
  /** Submits the last value of the path with a native form in a hidden input. */
  name?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  align?: PopoverContentProps["align"];
  container?: PopoverContentProps["container"];
  labels?: Partial<CascadingSelectLabels>;
}

const pathKey = (path: readonly string[]) => JSON.stringify(path);

interface SearchEntry {
  path: string[];
  options: CascadeOption[];
  selectable: boolean;
}

function isBranch(option: CascadeOption, loaded: Map<string, CascadeOption[]>, path: string[]) {
  return (
    (option.children?.length ?? 0) > 0 ||
    option.hasChildren === true ||
    (loaded.get(pathKey(path))?.length ?? 0) > 0
  );
}

/**
 * A field for a choice in a hierarchy, such as region, zone and woreda, or category and
 * product. The list opens one level at a time: choose an option with an arrow to open its
 * level, and the Back item (or Left arrow) to return. Typing searches every level at once and
 * lists whole paths, so a user who knows the name skips the drilling.
 *
 * @example
 * <Field>
 *   <FieldLabel>Branch location</FieldLabel>
 *   <CascadingSelect options={regions} placeholder="Region / zone / woreda" />
 * </Field>
 */
export function CascadingSelect({
  options,
  value,
  defaultValue = null,
  onValueChange,
  changeOnSelect = false,
  loadChildren,
  separator = " / ",
  displayValue,
  placeholder = "Select an option",
  searchPlaceholder = "Search all levels…",
  searchLabel = "Search",
  emptyText = "No results.",
  name,
  open: openProp,
  defaultOpen,
  onOpenChange,
  onBlur,
  align = "start",
  container,
  labels: labelsProp,
  disabled,
  ...props
}: CascadingSelectProps) {
  const field = useField();
  const labels = { ...defaultLabels, ...labelsProp };
  const [selected, setSelected] = useControllableState<string[] | null>({
    value,
    defaultValue,
  });
  const [level, setLevel] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [highlighted, setHighlighted] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const [loaded, setLoaded] = useState(() => new Map<string, CascadeOption[]>());
  const [loading, setLoading] = useState<string | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  // Labels of a chosen path whose levels were loaded on demand and may not be in `options`.
  const [chosen, setChosen] = useState<CascadeOption[]>([]);

  const childrenAt = (path: string[], option?: CascadeOption): CascadeOption[] =>
    option?.children ?? loaded.get(pathKey(path)) ?? [];

  /** The options along a path, as far as they are known. */
  const resolve = (path: readonly string[]): CascadeOption[] => {
    const found: CascadeOption[] = [];
    let list = options;
    for (const [index, step] of path.entries()) {
      const option = list.find((candidate) => candidate.value === step);
      if (!option) break;
      found.push(option);
      list = childrenAt(path.slice(0, index + 1), option);
    }
    return found;
  };

  const { setOpen, popoverProps, handleBlur } = usePickerPopover({
    open: openProp,
    defaultOpen,
    onOpenChange: (next) => {
      if (next) {
        // Open at the level of the current choice, on the choice, so its siblings are one
        // step away.
        setLevel(selected ? selected.slice(0, -1) : []);
        setSearch("");
        setHighlighted(selected ? (resolve(selected).at(-1)?.label ?? "") : "");
        setAnnouncement("");
      }
      onOpenChange?.(next);
    },
    onBlur,
  });

  const levelOptions = resolve(level);
  const parent = levelOptions.at(-1);
  const levelItems = level.length === 0 ? options : childrenAt(level, parent);
  const levelKey = pathKey(level);

  const commit = (path: string[]) => {
    const along = resolve(path);
    setChosen(along);
    setSelected(path);
    onValueChange?.(path, along);
    setOpen(false);
  };

  /**
   * Moves the highlight before the level changes. cmdk highlights its first item (Back) when
   * the highlighted item unmounts, so the highlight must leave the old level first.
   */
  const highlightBeforeLevelChange = (label: string) => {
    flushSync(() => setHighlighted(label));
  };

  const open = (path: string[], option: CascadeOption) => {
    const key = pathKey(path);
    const known = childrenAt(path, option);
    // Land on the first option of the new level rather than on Back.
    highlightBeforeLevelChange(known.find((child) => !child.disabled)?.label ?? "");
    setLevel(path);
    setSearch("");
    setFailed(null);
    if (known.length > 0 || !loadChildren || !option.hasChildren) {
      setAnnouncement(labels.levelOpened(option.label, known.length));
      return;
    }
    setLoading(key);
    setAnnouncement(labels.loading);
    loadChildren(option, path).then(
      (children) => {
        setLoaded((current) => new Map(current).set(key, children));
        setLoading((current) => (current === key ? null : current));
        setHighlighted(children.find((child) => !child.disabled)?.label ?? "");
        setAnnouncement(labels.levelOpened(option.label, children.length));
      },
      () => {
        setLoading((current) => (current === key ? null : current));
        setFailed(key);
        setAnnouncement(labels.loadError);
      },
    );
  };

  const back = () => {
    const up = level.slice(0, -1);
    // Land on the option the user came from.
    highlightBeforeLevelChange(parent?.label ?? "");
    setLevel(up);
    setSearch("");
    const upParent = resolve(up).at(-1);
    setAnnouncement(
      upParent
        ? labels.levelOpened(upParent.label, childrenAt(up, upParent).length)
        : labels.topLevel,
    );
  };

  // Every reachable path, for searching across levels.
  const entries: SearchEntry[] = [];
  const walk = (list: CascadeOption[], trail: CascadeOption[], path: string[]) => {
    for (const option of list) {
      if (option.disabled) continue;
      const nextPath = [...path, option.value];
      const nextTrail = [...trail, option];
      const branch = isBranch(option, loaded, nextPath);
      if (!branch || changeOnSelect) {
        entries.push({ path: nextPath, options: nextTrail, selectable: true });
      }
      walk(childrenAt(nextPath, option), nextTrail, nextPath);
    }
  };
  const searching = search.trim() !== "";
  if (searching) walk(options, [], []);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (searching) return;
    if (event.key === "ArrowLeft" && level.length > 0) {
      event.preventDefault();
      back();
    } else if (event.key === "ArrowRight") {
      const option = levelItems.find((item) => item.label === highlighted);
      if (option && !option.disabled && isBranch(option, loaded, [...level, option.value])) {
        event.preventDefault();
        open([...level, option.value], option);
      }
    }
  };

  const selectedKey = selected ? pathKey(selected) : null;
  const display = selected
    ? (() => {
        const along = resolve(selected);
        const path = along.length === selected.length ? along : chosen;
        if (path.length === 0) return selected.join(separator);
        return displayValue
          ? displayValue(path)
          : path.map((option) => option.label).join(separator);
      })()
    : null;

  return (
    <>
      <Popover {...popoverProps}>
        <PopoverTrigger asChild>
          <PickerTrigger
            placeholder={placeholder}
            disabled={disabled}
            icon={<ChevronsUpDown aria-hidden="true" className="text-muted-foreground" />}
            onBlur={handleBlur}
            {...props}
          >
            {display}
          </PickerTrigger>
        </PopoverTrigger>
        <PopoverContent
          data-slot="cascading-select-content"
          align={align}
          container={container}
          className="w-(--radix-popover-trigger-width) min-w-64 p-0"
          aria-labelledby={field?.labelId}
          aria-label={field ? undefined : placeholder}
        >
          <Command
            label={searchLabel}
            value={highlighted}
            onValueChange={setHighlighted}
            onKeyDown={handleKeyDown}
            className="rounded-md bg-transparent"
          >
            <CommandInput
              placeholder={searchPlaceholder}
              value={search}
              onValueChange={setSearch}
            />
            <CommandList className="max-h-72">
              {loading === levelKey && !searching ? (
                <CommandLoading>
                  <div className="px-2 py-6 text-center text-sm text-muted-foreground">
                    {labels.loading}
                  </div>
                </CommandLoading>
              ) : (
                <CommandEmpty>{failed === levelKey ? labels.loadError : emptyText}</CommandEmpty>
              )}
              {searching ? (
                <CommandGroup>
                  {entries.map((entry) => {
                    const text = entry.options.map((option) => option.label).join(separator);
                    const isSelected = pathKey(entry.path) === selectedKey;
                    return (
                      <CommandItem
                        key={pathKey(entry.path)}
                        value={text}
                        keywords={entry.options.flatMap((option) => [
                          option.value,
                          option.description ?? "",
                          ...(option.keywords ?? []),
                        ])}
                        data-checked={isSelected || undefined}
                        onSelect={() => commit(entry.path)}
                      >
                        <span className="min-w-0 flex-1 truncate">
                          {/* The parents are dimmed so the option itself stands out. */}
                          <span className="text-muted-foreground">
                            {entry.options
                              .slice(0, -1)
                              .map((option) => option.label + separator)
                              .join("")}
                          </span>
                          {entry.options.at(-1)?.label}
                        </span>
                        <Check
                          aria-hidden="true"
                          className={cn("text-primary", isSelected ? "opacity-100" : "opacity-0")}
                        />
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              ) : (
                <>
                  {level.length > 0 ? (
                    <CommandGroup>
                      <CommandItem value="__back__" sound="tap" onSelect={back}>
                        <ChevronLeft aria-hidden="true" className="rtl:rotate-180" />
                        {labels.back(levelOptions.at(-2)?.label ?? null)}
                      </CommandItem>
                      {changeOnSelect && parent ? (
                        <CommandItem
                          value="__level__"
                          data-checked={selectedKey === levelKey || undefined}
                          onSelect={() => commit(level)}
                        >
                          <span className="min-w-0 flex-1 truncate">
                            {labels.chooseLevel(parent.label)}
                          </span>
                          <Check
                            aria-hidden="true"
                            className={cn(
                              "text-primary",
                              selectedKey === levelKey ? "opacity-100" : "opacity-0",
                            )}
                          />
                        </CommandItem>
                      ) : null}
                    </CommandGroup>
                  ) : null}
                  <CommandGroup heading={parent?.label}>
                    {levelItems.map((option) => {
                      const path = [...level, option.value];
                      const branch = isBranch(option, loaded, path);
                      const count = childrenAt(path, option).length;
                      const inPath =
                        selected !== null &&
                        selected.length >= path.length &&
                        path.every((step, index) => selected[index] === step);
                      const isSelected = inPath && selected.length === path.length;
                      return (
                        <CommandItem
                          key={option.value}
                          value={option.label}
                          keywords={[
                            option.value,
                            option.description ?? "",
                            ...(option.keywords ?? []),
                          ]}
                          disabled={option.disabled}
                          sound={branch ? "tap" : "select"}
                          data-checked={isSelected || undefined}
                          onSelect={() => (branch ? open(path, option) : commit(path))}
                        >
                          <span className="grid min-w-0 flex-1">
                            <span className={cn("truncate", inPath && "font-medium")}>
                              {option.label}
                            </span>
                            {option.description ? (
                              <span className="truncate text-xs text-muted-foreground">
                                {option.description}
                              </span>
                            ) : null}
                          </span>
                          {branch ? (
                            <>
                              {count > 0 ? (
                                <span className="text-xs text-muted-foreground tabular-nums">
                                  <span aria-hidden="true">{count}</span>
                                  <span className="sr-only">, {labels.childCount(count)}</span>
                                </span>
                              ) : null}
                              <ChevronRight
                                aria-hidden="true"
                                className="text-muted-foreground rtl:rotate-180"
                              />
                            </>
                          ) : (
                            <Check
                              aria-hidden="true"
                              className={cn(
                                "text-primary",
                                isSelected ? "opacity-100" : "opacity-0",
                              )}
                            />
                          )}
                        </CommandItem>
                      );
                    })}
                  </CommandGroup>
                </>
              )}
            </CommandList>
          </Command>
          <span role="status" className="sr-only">
            {announcement}
          </span>
        </PopoverContent>
      </Popover>
      {name ? (
        <input type="hidden" name={name} value={selected?.at(-1) ?? ""} disabled={disabled} />
      ) : null}
    </>
  );
}
