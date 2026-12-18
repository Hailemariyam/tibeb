"use client";

import { useControllableState } from "@tibeb-ui/hooks";
import { Clock } from "lucide-react";
import { useState } from "react";
import { Combobox, type ComboboxOption, type ComboboxProps } from "../combobox/combobox.js";

/** Minutes since midnight for "HH:mm", or null when it is not a valid 24-hour time. */
export function timeToMinutes(value: string): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return hours * 60 + minutes;
}

/** "HH:mm" for minutes since midnight. */
export function minutesToTime(total: number): string {
  const hours = Math.floor(total / 60) % 24;
  const minutes = total % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

/**
 * Reads a typed time: "9", "9:30", "0930", "930", "9.30", "21:30", "9:30 pm", "9pm". Returns
 * "HH:mm", or null when it is not a time.
 */
export function parseTime(input: string): string | null {
  const text = input.trim().toLowerCase().replace(/\s+/g, "");
  const match = /^(\d{1,2})(?:[:.]?(\d{2}))?(am|pm|a|p)?$/.exec(text);
  if (!match) return null;
  let hours = Number(match[1]);
  const minutes = match[2] === undefined ? 0 : Number(match[2]);
  const meridiem = match[3]?.[0];
  if (minutes > 59) return null;
  if (meridiem) {
    if (hours < 1 || hours > 12) return null;
    if (meridiem === "a" && hours === 12) hours = 0;
    if (meridiem === "p" && hours !== 12) hours += 12;
  } else if (hours > 23) {
    return null;
  }
  return minutesToTime(hours * 60 + minutes);
}

/** Format "HH:mm" for display with the locale's clock, e.g. "2:30 PM" or "14:30". */
export function formatTime(value: string, locale?: string, hourCycle?: "h12" | "h23"): string {
  const minutes = timeToMinutes(value);
  if (minutes === null) return value;
  const date = new Date(2000, 0, 1, Math.floor(minutes / 60), minutes % 60);
  const cycle = hourCycle ? { hourCycle } : {};
  // 24-hour clocks read best with a two-digit hour: "08:00", not "8:00".
  const resolved = new Intl.DateTimeFormat(locale, { hour: "numeric", ...cycle }).resolvedOptions();
  const twentyFour = resolved.hourCycle === "h23" || resolved.hourCycle === "h24";
  return new Intl.DateTimeFormat(locale, {
    hour: twentyFour ? "2-digit" : "numeric",
    minute: "2-digit",
    ...cycle,
  }).format(date);
}

export interface TimePickerProps extends Omit<
  ComboboxProps,
  "options" | "value" | "defaultValue" | "onValueChange" | "onSearchChange" | "icon"
> {
  /** The time as "HH:mm" in 24-hour form, or `null` for none. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  /** Minutes between listed times. Defaults to 30. */
  step?: number;
  /** Earliest time, "HH:mm". Defaults to "00:00". */
  minTime?: string;
  /** Latest time, "HH:mm". Defaults to "23:59". */
  maxTime?: string;
  /** Locale for showing times. Defaults to the runtime locale. */
  locale?: string;
  /** Force a 12-hour or 24-hour clock instead of the locale's. */
  hourCycle?: "h12" | "h23";
  /** Offer typed times that are not on the list, such as 9:10 with a 30-minute step. Defaults to true. */
  allowCustom?: boolean;
  /** Text of the typed-time option. Defaults to "Use 9:10 AM". */
  customLabel?: (time: string) => string;
}

function timeOption(value: string, locale?: string, hourCycle?: "h12" | "h23"): ComboboxOption {
  const [hours = "0", minutes = "00"] = value.split(":");
  const hour = Number(hours);
  const twelve = hour % 12 === 0 ? 12 : hour % 12;
  return {
    value,
    label: formatTime(value, locale, hourCycle),
    // Found by either clock and without separators: "14:30", "2:30", "1430", "230".
    keywords: [value, `${twelve}:${minutes}`, `${hours}${minutes}`, `${twelve}${minutes}`],
  };
}

/**
 * A field for a time of day: open it to choose from times at a regular `step`, or type a time
 * such as "9:10", "2110" or "9pm" to filter the list or use that exact time. The value is
 * "HH:mm" in 24-hour form, whatever the clock the locale shows.
 *
 * @example
 * <Field>
 *   <FieldLabel>Pickup time</FieldLabel>
 *   <TimePicker minTime="08:00" maxTime="18:00" step={15} />
 * </Field>
 */
export function TimePicker({
  value,
  defaultValue,
  onValueChange,
  step = 30,
  minTime = "00:00",
  maxTime = "23:59",
  locale,
  hourCycle,
  allowCustom = true,
  customLabel,
  placeholder = "Pick a time",
  searchPlaceholder = "Type a time, like 9:30",
  searchLabel = "Search times",
  emptyText = "No time matches. Type it like 9:30 or 14:30.",
  onOpenChange,
  ...props
}: TimePickerProps) {
  const [time, setTime] = useControllableState<string | null>({
    value,
    defaultValue: defaultValue ?? null,
    onChange: onValueChange,
  });
  const [search, setSearch] = useState("");
  const min = timeToMinutes(minTime) ?? 0;
  const max = timeToMinutes(maxTime) ?? 24 * 60 - 1;
  const interval = Math.max(1, Math.round(step));

  const options: ComboboxOption[] = [];
  for (let minutes = min; minutes <= max; minutes += interval) {
    options.push(timeOption(minutesToTime(minutes), locale, hourCycle));
  }
  // The current value stays selectable even when it is off the step.
  if (time && !options.some((option) => option.value === time)) {
    options.push(timeOption(time, locale, hourCycle));
    options.sort((a, b) => a.value.localeCompare(b.value));
  }

  const typed = allowCustom ? parseTime(search) : null;
  const typedMinutes = typed === null ? null : timeToMinutes(typed);
  const offerTyped =
    typed !== null &&
    typedMinutes !== null &&
    typedMinutes >= min &&
    typedMinutes <= max &&
    !options.some((option) => option.value === typed);
  const shown = offerTyped
    ? [
        {
          ...timeOption(typed, locale, hourCycle),
          label: (customLabel ?? ((time) => `Use ${time}`))(formatTime(typed, locale, hourCycle)),
          // Always matches what was typed.
          keywords: [search],
        },
        ...options,
      ]
    : options;

  return (
    <Combobox
      data-slot="time-picker"
      icon={<Clock aria-hidden="true" className="text-muted-foreground" />}
      options={shown}
      value={time}
      onValueChange={setTime}
      onSearchChange={setSearch}
      onOpenChange={(open) => {
        if (!open) setSearch("");
        onOpenChange?.(open);
      }}
      placeholder={placeholder}
      searchPlaceholder={searchPlaceholder}
      searchLabel={searchLabel}
      emptyText={emptyText}
      {...props}
    />
  );
}
