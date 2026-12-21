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
import { Check, ChevronsUpDown } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode, type Ref } from "react";
import { PickerTrigger, type PickerTriggerProps } from "../internal/picker-trigger.js";
import { usePickerPopover } from "../internal/use-picker-popover.js";

export interface ComboboxOption {
  /** Stored in the form. */
  value: string;
  /** Shown and searched. Keep labels unique within a list. */
  label: string;
  /** A second line, also searched. */
  description?: string;
  /** Extra search terms: synonyms, codes or names in other languages. */
  keywords?: string[];
  /** Options with the same group are listed together under that heading. */
  group?: string;
  disabled?: boolean;
  /** An icon or avatar before the label. Decorative: the label names the option. */
  icon?: ReactNode;
}

/** Options in display order, grouped by `group`. Ungrouped options come first. */
export function groupOptions<T extends { group?: string }>(
  options: readonly T[],
): Array<{ heading: string | undefined; options: T[] }> {
  const groups = new Map<string | undefined, T[]>();
  for (const option of options) {
    const list = groups.get(option.group);
    if (list) list.push(option);
    else groups.set(option.group, [option]);
  }
  return [...groups].map(([heading, items]) => ({ heading, options: items }));
}

export interface ListPickerProps extends Omit<
  PickerTriggerProps,
  "value" | "defaultValue" | "onChange" | "children" | "placeholder" | "name"
> {
  options: ComboboxOption[];
  /** Shown when nothing is selected. */
  placeholder?: string;
  /** Placeholder of the search field. Defaults to "Search…". */
  searchPlaceholder?: string;
  /** Accessible name of the search field, e.g. "Search branches". Defaults to "Search". */
  searchLabel?: string;
  /** Shown when no option matches the search. */
  emptyText?: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Called as the search text changes, to load options from a server. */
  onSearchChange?: (search: string) => void;
  /** Set to false when the options are already filtered, e.g. by a server search. */
  shouldFilter?: boolean;
  /** Show a loading row while options are fetched. */
  loading?: boolean;
  /** Text of the loading row. Defaults to "Loading…". */
  loadingText?: string;
  /** Alignment of the list against the trigger. Defaults to "start". */
  align?: PopoverContentProps["align"];
  container?: PopoverContentProps["container"];
}

export interface ComboboxProps extends ListPickerProps {
  /** Icon at the end of the field. Defaults to an up-down chevron. */
  icon?: ReactNode;
  /** The selected option's value, or `null` for none. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  /** Submits the value with a native form in a hidden input. */
  name?: string;
}

/** The chosen option in a picker field: its icon, if any, then its label. */
export function OptionValue({ option }: { option: ComboboxOption }) {
  if (!option.icon) return option.label;
  return (
    <span className="flex min-w-0 items-center gap-2">
      <span aria-hidden="true" className="flex shrink-0 items-center">
        {option.icon}
      </span>
      <span className="truncate">{option.label}</span>
    </span>
  );
}

export function OptionContent({ option }: { option: ComboboxOption }) {
  return (
    <>
      {option.icon ? (
        <span aria-hidden="true" className="flex shrink-0 items-center">
          {option.icon}
        </span>
      ) : null}
      <span className="grid min-w-0 flex-1">
        <span className="truncate">{option.label}</span>
        {option.description ? (
          <span className="truncate text-xs text-muted-foreground">{option.description}</span>
        ) : null}
      </span>
    </>
  );
}

/** Searchable list content shared by Combobox and MultiSelect. */
export function OptionList({
  options,
  searchPlaceholder = "Search…",
  searchLabel = "Search",
  emptyText = "No results.",
  onSearchChange,
  shouldFilter,
  loading,
  loadingText = "Loading…",
  highlighted,
  multiple,
  renderItem,
  footer,
  inputRef,
}: Pick<
  ListPickerProps,
  | "options"
  | "searchPlaceholder"
  | "searchLabel"
  | "emptyText"
  | "onSearchChange"
  | "shouldFilter"
  | "loading"
  | "loadingText"
> & {
  highlighted?: string;
  multiple?: boolean;
  renderItem: (option: ComboboxOption) => ReactNode;
  footer?: ReactNode;
  inputRef?: Ref<HTMLInputElement>;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  // cmdk scrolls the highlighted option only just into view, which leaves the current choice
  // on the bottom edge of a long list. Center it once on open so its neighbours show too. An
  // option that was in view without scrolling stays where it is.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const list = listRef.current;
      const item = list?.querySelector('[cmdk-item][aria-selected="true"]');
      if (!list || !item || list.scrollTop === 0) return;
      const listBox = list.getBoundingClientRect();
      const itemBox = item.getBoundingClientRect();
      list.scrollTop += itemBox.top - listBox.top - (listBox.height - itemBox.height) / 2;
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <Command
      // cmdk names the search field with this label, rendered visually hidden.
      label={searchLabel}
      defaultValue={highlighted}
      shouldFilter={shouldFilter}
      className="rounded-md bg-transparent"
    >
      <CommandInput ref={inputRef} placeholder={searchPlaceholder} onValueChange={onSearchChange} />
      <CommandList ref={listRef} aria-multiselectable={multiple || undefined} className="max-h-72">
        {loading ? (
          <CommandLoading>
            <div className="px-2 py-6 text-center text-sm text-muted-foreground">{loadingText}</div>
          </CommandLoading>
        ) : (
          <CommandEmpty>{emptyText}</CommandEmpty>
        )}
        {groupOptions(options).map(({ heading, options: items }) => (
          <CommandGroup key={heading ?? ""} heading={heading}>
            {items.map(renderItem)}
          </CommandGroup>
        ))}
      </CommandList>
      {footer}
    </Command>
  );
}

/** Keywords that let an option be found by its value and description as well as its label. */
export function optionKeywords(option: ComboboxOption): string[] {
  return [option.value, option.description ?? "", ...(option.keywords ?? [])].filter(Boolean);
}

/**
 * A button that opens a searchable list and selects one option: for long lists such as
 * countries, customers or branches, where a Select would need scrolling. Type to filter, arrow
 * keys to move, Enter to select. Plays "select" on choice.
 *
 * @example
 * <Combobox
 *   options={branches}
 *   value={branch}
 *   onValueChange={setBranch}
 *   placeholder="Choose a branch"
 * />
 */
export function Combobox({
  options,
  value,
  defaultValue = null,
  onValueChange,
  open: openProp,
  defaultOpen,
  onOpenChange,
  onBlur,
  placeholder = "Select an option",
  searchPlaceholder,
  searchLabel,
  emptyText,
  onSearchChange,
  shouldFilter,
  loading,
  loadingText,
  name,
  icon,
  align = "start",
  container,
  ...props
}: ComboboxProps) {
  const field = useField();
  const [selected, setSelected] = useControllableState<string | null>({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const { setOpen, popoverProps, handleBlur } = usePickerPopover({
    open: openProp,
    defaultOpen,
    onOpenChange,
    onBlur,
  });
  // With server search the chosen option can drop out of `options`; keep showing its label.
  const [chosen, setChosen] = useState<ComboboxOption>();
  const current =
    options.find((option) => option.value === selected) ??
    (chosen?.value === selected ? chosen : undefined);

  return (
    <>
      <Popover {...popoverProps}>
        <PopoverTrigger asChild>
          <PickerTrigger
            placeholder={placeholder}
            icon={icon ?? <ChevronsUpDown aria-hidden="true" className="text-muted-foreground" />}
            onBlur={handleBlur}
            {...props}
          >
            {current ? <OptionValue option={current} /> : null}
          </PickerTrigger>
        </PopoverTrigger>
        <PopoverContent
          data-slot="combobox-content"
          align={align}
          container={container}
          className="w-(--radix-popover-trigger-width) min-w-56 p-0"
          aria-labelledby={field?.labelId}
          aria-label={field ? undefined : placeholder}
        >
          <OptionList
            options={options}
            searchPlaceholder={searchPlaceholder}
            searchLabel={searchLabel}
            emptyText={emptyText}
            onSearchChange={onSearchChange}
            shouldFilter={shouldFilter}
            loading={loading}
            loadingText={loadingText}
            highlighted={current?.label}
            renderItem={(option) => {
              const isSelected = option.value === selected;
              return (
                <CommandItem
                  key={option.value}
                  value={option.label}
                  keywords={optionKeywords(option)}
                  disabled={option.disabled}
                  data-checked={isSelected || undefined}
                  onSelect={() => {
                    setChosen(option);
                    setSelected(option.value);
                    setOpen(false);
                  }}
                >
                  <OptionContent option={option} />
                  <Check
                    aria-hidden="true"
                    className={cn("text-primary", isSelected ? "opacity-100" : "opacity-0")}
                  />
                </CommandItem>
              );
            }}
          />
        </PopoverContent>
      </Popover>
      {name ? <input type="hidden" name={name} value={selected ?? ""} /> : null}
    </>
  );
}
