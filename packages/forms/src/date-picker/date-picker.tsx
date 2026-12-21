"use client";

import { useControllableState, useMediaQuery } from "@tibeb-ui/hooks";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
  type PopoverContentProps,
} from "@tibeb-ui/overlays";
import { Button, useField } from "@tibeb-ui/ui";
import { cn, formatDate } from "@tibeb-ui/utils";
import { formatISO, isBefore, isSameDay } from "date-fns";
import { CalendarDays } from "lucide-react";
import { useState, type ReactNode } from "react";
import type { DateRange, Matcher, PropsBase } from "react-day-picker";
import { Calendar, type CalendarSystem } from "../calendar/calendar.js";
import { PickerTrigger, type PickerTriggerProps } from "../internal/picker-trigger.js";
import { usePickerPopover } from "../internal/use-picker-popover.js";

/** Calendar options a picker passes through, such as `captionLayout` or `weekStartsOn`. */
export type PickerCalendarProps = Omit<
  PropsBase,
  "mode" | "required" | "disabled" | "locale" | "autoFocus" | "numberOfMonths"
>;

interface PickerBaseProps extends Omit<
  PickerTriggerProps,
  "value" | "defaultValue" | "onChange" | "children" | "placeholder" | "name"
> {
  /** Shown when nothing is picked. */
  placeholder?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** A locale from `react-day-picker/locale`. Translates the calendar and the trigger text. */
  locale?: PropsBase["locale"];
  /** How the trigger shows dates. Defaults to the medium date style, e.g. "Mar 4, 2026". */
  formatOptions?: Intl.DateTimeFormatOptions;
  /**
   * `ethiopic` shows Ethiopian months in the calendar and the field ("11 መጋቢት 2018"). The
   * value is still a JavaScript `Date`. Defaults to `gregorian`.
   */
  calendar?: CalendarSystem;
  /** Earliest date that can be picked. Earlier months are not shown. */
  minDate?: Date;
  /** Latest date that can be picked. Later months are not shown. */
  maxDate?: Date;
  /** Days that cannot be picked: dates, ranges, `{ dayOfWeek: [0, 6] }` or a function. */
  disabledDates?: Matcher | Matcher[];
  /** Extra calendar options, such as `captionLayout="dropdown"` or `weekStartsOn`. */
  calendarProps?: PickerCalendarProps;
  /** Submits the value with a native form in a hidden input, as an ISO 8601 date. */
  name?: string;
  /** Alignment of the calendar against the trigger. Defaults to "start". */
  align?: PopoverContentProps["align"];
  /** Element to portal the calendar into. */
  container?: PopoverContentProps["container"];
}

function dateMatchers(minDate?: Date, maxDate?: Date, disabled?: Matcher | Matcher[]): Matcher[] {
  return [
    ...(minDate ? [{ before: minDate }] : []),
    ...(maxDate ? [{ after: maxDate }] : []),
    ...(disabled === undefined ? [] : [disabled].flat()),
  ];
}

/** The locale and options a picker formats its value with. */
function displayFormat(
  calendar: CalendarSystem,
  locale: PropsBase["locale"],
  formatOptions: Intl.DateTimeFormatOptions | undefined,
): { locale: string | undefined; options: Intl.DateTimeFormatOptions } {
  if (calendar === "ethiopic") {
    return {
      locale: locale?.code ?? "am-ET",
      // Spelled-out fields leave out the era, which Intl writes as a Latin "AM" in Amharic.
      options: {
        calendar: "ethiopic",
        day: "numeric",
        month: "long",
        year: "numeric",
        ...formatOptions,
      },
    };
  }
  return { locale: locale?.code, options: formatOptions ?? { dateStyle: "medium" } };
}

/** An ISO 8601 calendar date (2026-03-04) in local time, for form submission. */
export function toIsoDate(date: Date): string {
  return formatISO(date, { representation: "date" });
}

export interface DatePickerLabels {
  /** Name of the calendar popover when the picker is not inside a Field. Defaults to "Choose date". */
  dialog?: string;
  /** The clear button. Defaults to "Clear". */
  clear?: string;
}

export interface DatePickerProps extends PickerBaseProps {
  /** The picked date, or `null` for none. */
  value?: Date | null;
  defaultValue?: Date | null;
  onValueChange?: (date: Date | null) => void;
  /** Show a Clear button under the calendar when a date is picked. */
  clearable?: boolean;
  labels?: DatePickerLabels;
}

/**
 * A button that shows a date and opens a calendar to change it. Picking a day closes the
 * calendar and returns focus to the button. Works inside `Field` and `FormField`: spread React
 * Hook Form's `field` and map `onChange` to `onValueChange`.
 *
 * @example
 * <FormField
 *   control={form.control}
 *   name="dueDate"
 *   label="Due date"
 *   render={({ field: { value, onChange, ...field } }) => (
 *     <DatePicker value={value} onValueChange={onChange} minDate={new Date()} {...field} />
 *   )}
 * />
 */
export function DatePicker({
  value,
  defaultValue = null,
  onValueChange,
  open: openProp,
  defaultOpen,
  onOpenChange,
  onBlur,
  placeholder = "Pick a date",
  locale,
  formatOptions,
  calendar = "gregorian",
  minDate,
  maxDate,
  disabledDates,
  calendarProps,
  clearable = false,
  labels,
  name,
  align = "start",
  container,
  ...props
}: DatePickerProps) {
  const field = useField();
  const [date, setDate] = useControllableState<Date | null>({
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
  const display = displayFormat(calendar, locale, formatOptions);
  const text = date ? formatDate(date, { locale: display.locale, ...display.options }) : null;

  return (
    <>
      <Popover {...popoverProps}>
        <PopoverTrigger asChild>
          <PickerTrigger
            placeholder={placeholder}
            icon={<CalendarDays aria-hidden="true" className="text-muted-foreground" />}
            onBlur={handleBlur}
            {...props}
          >
            {text}
          </PickerTrigger>
        </PopoverTrigger>
        <PopoverContent
          data-slot="date-picker-content"
          align={align}
          container={container}
          aria-labelledby={field?.labelId}
          aria-label={field ? undefined : (labels?.dialog ?? "Choose date")}
          className="w-auto p-0"
          // The calendar focuses the picked day, or today, itself.
          onOpenAutoFocus={(event) => event.preventDefault()}
        >
          <Calendar
            mode="single"
            required
            // The popover just opened from the trigger, so focus moves to the picked day.
            // eslint-disable-next-line jsx-a11y-x/no-autofocus
            autoFocus
            selected={date ?? undefined}
            defaultMonth={date ?? undefined}
            onSelect={(next) => {
              setDate(next);
              setOpen(false);
            }}
            calendar={calendar}
            locale={locale}
            disabled={dateMatchers(minDate, maxDate, disabledDates)}
            startMonth={minDate}
            endMonth={maxDate}
            {...calendarProps}
          />
          {clearable && date ? (
            <div className="flex justify-end border-t p-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setDate(null);
                  setOpen(false);
                }}
              >
                {labels?.clear ?? "Clear"}
              </Button>
            </div>
          ) : null}
        </PopoverContent>
      </Popover>
      {name ? <input type="hidden" name={name} value={date ? toIsoDate(date) : ""} /> : null}
    </>
  );
}

/** A complete date range. Both ends are included. */
export interface DateRangeValue {
  from: Date;
  to: Date;
}

export interface DateRangePreset {
  label: string;
  value: DateRangeValue;
}

export interface DateRangePickerLabels {
  /** Name of the calendar popover when the picker is not inside a Field. */
  dialog?: string;
  /** Announced while waiting for the first day. Defaults to "Choose the start date". */
  chooseStart?: string;
  /** Announced after the first day. Defaults to "Choose the end date". */
  chooseEnd?: string;
  /** Name of the preset list. Defaults to "Presets". */
  presets?: string;
}

export interface DateRangePickerProps extends PickerBaseProps {
  /** The picked range, or `null` for none. */
  value?: DateRangeValue | null;
  defaultValue?: DateRangeValue | null;
  onValueChange?: (range: DateRangeValue | null) => void;
  /** Ranges offered as one-click shortcuts beside the calendar, such as "Last 7 days". */
  presets?: DateRangePreset[];
  /** Months shown side by side. Defaults to 2 on wide screens and 1 on narrow ones. */
  numberOfMonths?: number;
  labels?: DateRangePickerLabels;
}

/** Format a range with the locale's range style, e.g. "Mar 4 – 10, 2026". */
export function formatDateRange(
  range: DateRangeValue,
  locale?: string,
  options: Intl.DateTimeFormatOptions = { dateStyle: "medium" },
): string {
  return new Intl.DateTimeFormat(locale, options).formatRange(range.from, range.to);
}

function sameRange(a: DateRangeValue | null, b: DateRangeValue): boolean {
  return a !== null && isSameDay(a.from, b.from) && isSameDay(a.to, b.to);
}

/**
 * A button that shows a date range and opens a calendar to change it: the first day picked is
 * the start, the second the end, in either order. The range is only saved once both ends are
 * picked, so Escape halfway keeps the previous range. Add `presets` for common ranges.
 *
 * @example
 * <DateRangePicker
 *   value={range}
 *   onValueChange={setRange}
 *   presets={[{ label: "Last 7 days", value: { from: subDays(today, 6), to: today } }]}
 * />
 */
export function DateRangePicker({
  value,
  defaultValue = null,
  onValueChange,
  open: openProp,
  defaultOpen,
  onOpenChange,
  onBlur,
  placeholder = "Pick a date range",
  locale,
  formatOptions,
  calendar = "gregorian",
  minDate,
  maxDate,
  disabledDates,
  calendarProps,
  presets,
  numberOfMonths,
  labels,
  name,
  align = "start",
  container,
  ...props
}: DateRangePickerProps) {
  const field = useField();
  const [range, setRange] = useControllableState<DateRangeValue | null>({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const picker = usePickerPopover({ open: openProp, defaultOpen, onOpenChange, onBlur });
  // The first day of a range being picked. Only a complete range is saved.
  const [start, setStart] = useState<Date | null>(null);
  const wide = useMediaQuery("(min-width: 40rem)");

  function setOpen(next: boolean) {
    setStart(null);
    picker.setOpen(next);
  }

  function commit(next: DateRangeValue) {
    setRange(next);
    setOpen(false);
  }

  const selected: DateRange | undefined = start
    ? { from: start, to: undefined }
    : (range ?? undefined);
  const display = displayFormat(calendar, locale, formatOptions);
  const text = range ? formatDateRange(range, display.locale, display.options) : null;
  const footer: ReactNode = start
    ? (labels?.chooseEnd ?? "Choose the end date")
    : (labels?.chooseStart ?? "Choose the start date");

  return (
    <>
      <Popover
        {...picker.popoverProps}
        onOpenChange={(next) => {
          if (!next) setStart(null);
          picker.popoverProps.onOpenChange(next);
        }}
      >
        <PopoverTrigger asChild>
          <PickerTrigger
            placeholder={placeholder}
            icon={<CalendarDays aria-hidden="true" className="text-muted-foreground" />}
            onBlur={picker.handleBlur}
            {...props}
          >
            {text}
          </PickerTrigger>
        </PopoverTrigger>
        <PopoverContent
          data-slot="date-range-picker-content"
          align={align}
          container={container}
          aria-labelledby={field?.labelId}
          aria-label={field ? undefined : (labels?.dialog ?? "Choose dates")}
          className="w-auto max-w-[calc(100vw-1rem)] p-0"
          onOpenAutoFocus={(event) => event.preventDefault()}
        >
          <div className="flex flex-col sm:flex-row">
            {presets && presets.length > 0 ? (
              <div
                role="group"
                aria-label={labels?.presets ?? "Presets"}
                className="flex flex-wrap gap-1 border-b p-2 sm:w-40 sm:flex-col sm:flex-nowrap sm:border-e sm:border-b-0"
              >
                {presets.map((preset) => (
                  <Button
                    key={preset.label}
                    variant="ghost"
                    size="sm"
                    sound="select"
                    aria-pressed={sameRange(range, preset.value)}
                    className={cn(
                      "justify-start font-normal aria-pressed:bg-primary-soft aria-pressed:font-medium aria-pressed:text-primary-emphasis",
                      "forced-colors:aria-pressed:outline-2 forced-colors:aria-pressed:outline-solid forced-colors:aria-pressed:-outline-offset-2 forced-colors:aria-pressed:outline-[Highlight]",
                    )}
                    onClick={() => commit(preset.value)}
                  >
                    {preset.label}
                  </Button>
                ))}
              </div>
            ) : null}
            <Calendar
              mode="range"
              // The popover just opened from the trigger, so focus moves into the calendar.
              // eslint-disable-next-line jsx-a11y-x/no-autofocus
              autoFocus
              selected={selected}
              defaultMonth={range?.from}
              numberOfMonths={numberOfMonths ?? (wide ? 2 : 1)}
              onSelect={(_next, day) => {
                if (!start) {
                  setStart(day);
                  return;
                }
                commit(isBefore(day, start) ? { from: day, to: start } : { from: start, to: day });
              }}
              calendar={calendar}
              locale={locale}
              disabled={dateMatchers(minDate, maxDate, disabledDates)}
              startMonth={minDate}
              endMonth={maxDate}
              footer={footer}
              {...calendarProps}
            />
          </div>
        </PopoverContent>
      </Popover>
      {name ? (
        <input
          type="hidden"
          name={name}
          value={range ? `${toIsoDate(range.from)}/${toIsoDate(range.to)}` : ""}
        />
      ) : null}
    </>
  );
}
