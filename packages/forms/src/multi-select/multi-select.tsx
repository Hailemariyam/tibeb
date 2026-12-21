"use client";

import { useControllableState } from "@tibeb-ui/hooks";
import { CommandItem, Popover, PopoverContent, PopoverTrigger } from "@tibeb-ui/overlays";
import { Badge, Button, useField } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { Check, ChevronsUpDown } from "lucide-react";
import { useRef, useState } from "react";
import {
  OptionContent,
  OptionList,
  optionKeywords,
  type ComboboxOption,
  type ListPickerProps,
} from "../combobox/combobox.js";
import { PickerTrigger } from "../internal/picker-trigger.js";
import { usePickerPopover } from "../internal/use-picker-popover.js";

export interface MultiSelectLabels {
  /** Chip for the options that do not fit. Defaults to "+3 more". */
  more?: (count: number) => string;
  /** The clear button. Defaults to "Clear all". */
  clear?: string;
  /** Shown when `maxSelected` is reached. Defaults to "You can choose up to 3." */
  limit?: (max: number) => string;
  /** How many are chosen, under the list. Defaults to "2 selected", or "2 of 5 selected" with `maxSelected`. */
  selected?: (count: number, max: number | undefined) => string;
}

export interface MultiSelectProps extends ListPickerProps {
  /** The selected values, in the order they were chosen. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** Most options that can be chosen. The rest are disabled once it is reached. */
  maxSelected?: number;
  /** Chips shown in the trigger before "+N more". Defaults to 3. */
  maxChips?: number;
  /** Locale for joining the selected labels in the accessible name. */
  locale?: string;
  /** Submits each value with a native form in a hidden input. */
  name?: string;
  labels?: MultiSelectLabels;
}

const EMPTY: string[] = [];

const selectedCount = (count: number, max: number | undefined) =>
  max === undefined ? `${count} selected` : `${count} of ${max} selected`;

/**
 * A button that opens a searchable list where several options can be chosen, such as tags,
 * branches or team members. The list stays open while choosing; Escape or clicking outside
 * closes it. Chosen options show as chips in the trigger. Plays toggle sounds.
 *
 * @example
 * <MultiSelect options={regions} value={regions} onValueChange={setRegions} maxSelected={5} />
 */
export function MultiSelect({
  options,
  value,
  defaultValue = EMPTY,
  onValueChange,
  open: openProp,
  defaultOpen,
  onOpenChange,
  onBlur,
  placeholder = "Select options",
  searchPlaceholder,
  searchLabel,
  emptyText,
  onSearchChange,
  shouldFilter,
  loading,
  loadingText,
  maxSelected,
  maxChips = 3,
  locale,
  name,
  labels,
  align = "start",
  container,
  className,
  ...props
}: MultiSelectProps) {
  const field = useField();
  const searchRef = useRef<HTMLInputElement>(null);
  const [selected, setSelected] = useControllableState<string[]>({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const { popoverProps, handleBlur } = usePickerPopover({
    open: openProp,
    defaultOpen,
    onOpenChange,
    onBlur,
  });
  // With server search chosen options can drop out of `options`; keep their labels.
  const [known, setKnown] = useState<ReadonlyMap<string, ComboboxOption>>(new Map());
  const chosen = selected
    .map((item) => options.find((option) => option.value === item) ?? known.get(item))
    .filter((option): option is ComboboxOption => option !== undefined);
  const atLimit = maxSelected !== undefined && selected.length >= maxSelected;
  const visible = chosen.slice(0, maxChips);
  const hidden = chosen.length - visible.length;
  const more = labels?.more ?? ((count: number) => `+${count} more`);

  function toggle(option: ComboboxOption) {
    setKnown((current) => new Map(current).set(option.value, option));
    setSelected((current) =>
      current.includes(option.value)
        ? current.filter((item) => item !== option.value)
        : [...current, option.value],
    );
  }

  return (
    <>
      <Popover {...popoverProps}>
        <PopoverTrigger asChild>
          <PickerTrigger
            placeholder={placeholder}
            icon={<ChevronsUpDown aria-hidden="true" className="text-muted-foreground" />}
            onBlur={handleBlur}
            className={cn("h-auto min-h-control-md py-1", className)}
            {...props}
          >
            {chosen.length > 0 ? (
              <>
                {/* Chips are visual; the joined labels are what assistive technology reads. */}
                <span className="sr-only">
                  {new Intl.ListFormat(locale, { type: "conjunction" }).format(
                    chosen.map((option) => option.label),
                  )}
                </span>
                <span aria-hidden="true" className="flex flex-wrap gap-1">
                  {visible.map((option) => (
                    <Badge key={option.value} tone="neutral" appearance="soft">
                      {option.label}
                    </Badge>
                  ))}
                  {hidden > 0 ? (
                    <Badge tone="neutral" appearance="outline">
                      {more(hidden)}
                    </Badge>
                  ) : null}
                </span>
              </>
            ) : null}
          </PickerTrigger>
        </PopoverTrigger>
        <PopoverContent
          data-slot="multi-select-content"
          align={align}
          container={container}
          className="w-(--radix-popover-trigger-width) min-w-64 p-0"
          aria-labelledby={field?.labelId}
          aria-label={field ? undefined : placeholder}
        >
          <OptionList
            multiple
            inputRef={searchRef}
            options={options}
            searchPlaceholder={searchPlaceholder}
            searchLabel={searchLabel}
            emptyText={emptyText}
            onSearchChange={onSearchChange}
            shouldFilter={shouldFilter}
            loading={loading}
            loadingText={loadingText}
            renderItem={(option) => {
              const isSelected = selected.includes(option.value);
              return (
                <CommandItem
                  key={option.value}
                  value={option.label}
                  keywords={optionKeywords(option)}
                  disabled={option.disabled || (atLimit && !isSelected)}
                  // cmdk uses aria-selected for the highlighted row, so chosen rows are
                  // exposed with aria-checked, which options in a multi-select list support.
                  aria-checked={isSelected}
                  sound={isSelected ? "toggleOff" : "toggleOn"}
                  onSelect={() => toggle(option)}
                >
                  <span
                    aria-hidden="true"
                    data-checked={isSelected || undefined}
                    className={cn(
                      "flex size-4 shrink-0 items-center justify-center rounded-sm border border-input bg-surface shadow-xs",
                      "transition-[background-color,border-color] duration-150 motion-reduce:transition-none",
                      "data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground",
                    )}
                  >
                    {isSelected ? <Check className="size-3" /> : null}
                  </span>
                  <OptionContent option={option} />
                </CommandItem>
              );
            }}
            footer={
              selected.length > 0 || atLimit ? (
                <div className="flex items-center justify-between gap-2 border-t p-2">
                  <p className="ps-1 text-xs text-muted-foreground" aria-live="polite">
                    {atLimit && maxSelected !== undefined
                      ? (labels?.limit ?? ((max: number) => `You can choose up to ${max}.`))(
                          maxSelected,
                        )
                      : (labels?.selected ?? selectedCount)(selected.length, maxSelected)}
                  </p>
                  <Button
                    variant="ghost"
                    size="sm"
                    sound="toggleOff"
                    onClick={() => {
                      setSelected(EMPTY);
                      // The footer goes away with the selection, so keep focus in the list.
                      searchRef.current?.focus();
                    }}
                  >
                    {labels?.clear ?? "Clear all"}
                  </Button>
                </div>
              ) : null
            }
          />
        </PopoverContent>
      </Popover>
      {name
        ? selected.map((item) => <input key={item} type="hidden" name={name} value={item} />)
        : null}
    </>
  );
}
