"use client";

import { useSound } from "@tibeb-ui/sound";
import { buttonVariants, useDirection } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from "lucide-react";
import { DayPicker as EthiopicDayPicker } from "@daypicker/ethiopic";
import { useEffect, useRef } from "react";
import {
  DayPicker,
  labelDayButton as defaultLabelDayButton,
  type ChevronProps,
  type ClassNames,
  type DateLib,
  type DateLibOptions,
  type DayButtonProps,
  type DayPickerProps,
} from "react-day-picker";

/** The calendar system of the grid. The value is always a JavaScript `Date`. */
export type CalendarSystem = "gregorian" | "ethiopic";

export type CalendarProps = DayPickerProps & {
  /**
   * `ethiopic` shows Ethiopian months (Meskerem to Pagume) with Amharic names and Ge'ez
   * numerals by default; pass `locale` and `numerals="latn"` to change them. Defaults to
   * `gregorian`.
   */
  calendar?: CalendarSystem;
};

const navButton = cn(
  buttonVariants({ variant: "ghost", size: "icon-sm" }),
  "aria-disabled:pointer-events-none aria-disabled:opacity-50",
);

/**
 * Styles for every part of the calendar, in semantic tokens. Days are styled by
 * `CalendarDayButton`, which reads the selection state directly.
 */
const calendarClassNames: ClassNames = {
  root: "w-fit",
  months: "relative flex flex-col gap-4 sm:flex-row",
  month: "grid content-start gap-3",
  months_dropdown: "",
  years_dropdown: "",
  nav: "absolute inset-x-0 top-0 z-10 flex h-control-sm items-center justify-between",
  button_previous: navButton,
  button_next: navButton,
  chevron: "",
  month_caption: "flex h-control-sm items-center justify-center px-control-sm",
  caption_label: cn(
    "inline-flex items-center gap-1 text-sm font-medium whitespace-nowrap select-none",
    "[&>svg]:size-3.5 [&>svg]:text-muted-foreground",
  ),
  dropdowns: "flex items-center justify-center gap-1.5",
  dropdown_root: cn(
    "relative inline-flex h-control-sm items-center rounded-md border border-input bg-surface ps-2.5 pe-1.5 shadow-xs",
    "transition-colors duration-150 hover:bg-muted motion-reduce:transition-none",
    "has-focus-visible:outline-2 has-focus-visible:outline-solid has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
  ),
  // The native select sits invisibly on top of the label, so it keeps native keyboard and
  // screen reader behavior while looking like the rest of the calendar.
  dropdown: "absolute inset-0 cursor-pointer bg-surface text-surface-foreground opacity-0",
  month_grid: "border-collapse",
  weekdays: "",
  weekday: "size-9 p-0 text-xs font-normal text-muted-foreground select-none",
  weeks: "",
  week: "",
  week_number_header: "size-9 p-0 text-xs font-normal text-muted-foreground",
  week_number: "size-9 p-0 text-center text-xs text-muted-foreground tabular-nums",
  day: "relative size-9 p-0 text-center text-sm",
  day_button: "",
  footer: "pt-3 text-sm text-muted-foreground",
  // Day modifiers, applied to the cell. Range ends and middles share a soft band, which is
  // rounded where it starts and ends, and also where it wraps at the edges of a week.
  selected: "",
  range_start: "rounded-s-md bg-primary-soft last:rounded-e-md",
  range_middle: "bg-primary-soft first:rounded-s-md last:rounded-e-md",
  range_end: "rounded-e-md bg-primary-soft first:rounded-s-md",
  today: "",
  outside: "",
  disabled: "",
  focused: "",
  hidden: "invisible",
  weeks_before_enter: "",
  weeks_before_exit: "",
  weeks_after_enter: "",
  weeks_after_exit: "",
  caption_after_enter: "",
  caption_after_exit: "",
  caption_before_enter: "",
  caption_before_exit: "",
};

function CalendarChevron({ orientation = "left", className }: ChevronProps) {
  const Icon = { left: ChevronLeft, right: ChevronRight, up: ChevronUp, down: ChevronDown }[
    orientation
  ];
  return (
    <Icon
      aria-hidden="true"
      // Previous and next point the other way in right-to-left layouts.
      className={cn(
        "size-4",
        (orientation === "left" || orientation === "right") && "rtl:rotate-180",
        className,
      )}
    />
  );
}

/** A day in the grid. Exported for custom `components.DayButton` that wrap it. */
export function CalendarDayButton({ day: _day, modifiers, className, ...props }: DayButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  // DayPicker moves focus by marking a day as focused; the button follows it.
  useEffect(() => {
    if (modifiers.focused) ref.current?.focus();
  }, [modifiers.focused]);

  const middle = Boolean(modifiers.range_middle);
  const endpoint = Boolean(modifiers.selected) && !middle;
  return (
    <button
      ref={ref}
      data-slot="calendar-day"
      className={cn(
        "relative inline-flex size-9 items-center justify-center rounded-md text-sm tabular-nums outline-none",
        "transition-colors duration-150 motion-reduce:transition-none",
        "hover:bg-muted focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
        "disabled:pointer-events-none disabled:text-muted-foreground disabled:opacity-50",
        modifiers.outside && !modifiers.selected && "text-muted-foreground",
        // Today gets a dot as well as weight, so it is not told apart by color alone.
        modifiers.today &&
          "font-semibold after:absolute after:inset-x-0 after:bottom-1 after:mx-auto after:size-1 after:rounded-full after:bg-current after:content-['']",
        endpoint && "bg-primary font-medium text-primary-foreground hover:bg-primary-hover",
        middle && "rounded-none text-primary-emphasis hover:bg-primary-soft-hover",
        // Forced colors drop the fills, so selected days keep an outline there (the focus ring
        // replaces it while focused).
        endpoint &&
          "forced-colors:not-focus-visible:outline-2 forced-colors:not-focus-visible:outline-solid forced-colors:not-focus-visible:-outline-offset-2 forced-colors:not-focus-visible:outline-[Highlight]",
        middle &&
          "forced-colors:not-focus-visible:outline-1 forced-colors:not-focus-visible:outline-solid forced-colors:not-focus-visible:-outline-offset-1 forced-colors:not-focus-visible:outline-[Highlight]",
        className,
      )}
      {...props}
    />
  );
}

/**
 * Removes an English ordinal suffix from the day number in a label: "December 1st, 2026"
 * becomes "December 1, 2026". The button shows "1", and WCAG 2.5.3 (Label in Name) needs the
 * visible text in the accessible name, so speech users can say "click 1".
 */
export function plainDayLabel(label: string, day: number): string {
  return label.replace(
    new RegExp(`(?<![\\p{L}\\p{N}])(${day})(?:st|nd|rd|th)(?![\\p{L}\\p{N}])`, "u"),
    "$1",
  );
}

/** Translates the English parts DayPicker adds to an Amharic day label. */
function toAmharicDayLabel(label: string): string {
  return label.replace(/^Today, /, "ዛሬ, ").replace(/, selected$/, ", ተመርጧል");
}

let amharicDateFormat: Intl.DateTimeFormat | undefined;

/**
 * An all-Amharic day label, for Ethiopian grids with Latin digits: there the add-on spells the
 * month in English ("ዓርብ, Megabit 11, 2018").
 */
function amharicDayLabel(date: Date, modifiers: { today?: boolean; selected?: boolean }): string {
  amharicDateFormat ??= new Intl.DateTimeFormat("am-ET", {
    calendar: "ethiopic",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const label = amharicDateFormat.format(date);
  return `${modifiers.today ? "ዛሬ, " : ""}${label}${modifiers.selected ? ", ተመርጧል" : ""}`;
}

let amharicMonthFormat: Intl.DateTimeFormat | undefined;

/** The Amharic name of the Ethiopian month a date falls in, e.g. "ታኅሣሥ". */
function amharicMonthName(date: Date): string {
  amharicMonthFormat ??= new Intl.DateTimeFormat("am-ET", { calendar: "ethiopic", month: "long" });
  return amharicMonthFormat.format(date);
}

/** "መጋቢት 2018": the add-on's caption with the month in Amharic. */
function amharicCaption(month: Date, options?: DateLibOptions, dateLib?: DateLib): string {
  return (dateLib?.format(month, "LLLL y", options) ?? "").replace(/^\S+/, amharicMonthName(month));
}

/**
 * A month grid for picking a day, several days or a range, built on React DayPicker. Arrow
 * keys move between days, Page Up and Page Down change month, Home and End jump to the start or
 * end of the week. Pass `locale` from `react-day-picker/locale` to translate it. Inside a
 * right-to-left `DirectionProvider` the grid and its arrow keys follow automatically; `dir`
 * overrides that. Plays the "select" sound when a day is picked.
 *
 * @example
 * const [date, setDate] = useState<Date>();
 * <Calendar mode="single" selected={date} onSelect={setDate} />
 */
export function Calendar({
  calendar = "gregorian",
  className,
  classNames,
  components,
  formatters,
  labels,
  showOutsideDays,
  onDayClick,
  ...props
}: CalendarProps) {
  const { play } = useSound();
  // Only force a direction from context when it is right-to-left; otherwise inherit from the
  // page, so an app that sets <html dir> without a provider still works.
  const direction = useDirection();
  const localeLabel = props.locale?.labels?.labelDayButton;
  // The Ethiopic locale translates navigation but leaves "Today" and "selected" in English.
  const amharic = calendar === "ethiopic" && (props.locale?.code ?? "am-ET").startsWith("am");
  const latinDigits = props.numerals !== undefined && props.numerals !== "geez";
  const labelDay =
    labels?.labelDayButton ??
    (typeof localeLabel === "function" ? localeLabel : defaultLabelDayButton);
  // The Ethiopic picker is React DayPicker with an Ethiopian date library and locale.
  // Its props type `locale` as a date-fns Locale, which DayPicker locales extend.
  const Picker = (calendar === "ethiopic" ? EthiopicDayPicker : DayPicker) as typeof DayPicker;
  return (
    <Picker
      data-slot="calendar"
      data-calendar={calendar}
      // Beside another month, outside days would repeat days that month already shows.
      showOutsideDays={showOutsideDays ?? (props.numberOfMonths ?? 1) < 2}
      className={cn("p-3", className)}
      classNames={{ ...calendarClassNames, ...classNames }}
      components={{ Chevron: CalendarChevron, DayButton: CalendarDayButton, ...components }}
      formatters={
        amharic
          ? {
              // The add-on spells some months its own way (ታህሳስ), and in English with Latin
              // digits. Use the CLDR names that Intl and formatDate use (ታኅሣሥ) everywhere.
              formatCaption: amharicCaption,
              formatMonthDropdown: (month) => amharicMonthName(month),
              ...formatters,
            }
          : formatters
      }
      labels={{
        ...(amharic ? { labelGrid: amharicCaption } : null),
        ...labels,
        labelDayButton: (date, modifiers, options, dateLib) => {
          if (amharic && latinDigits && !labels?.labelDayButton) {
            return amharicDayLabel(date, modifiers);
          }
          const label = plainDayLabel(labelDay(date, modifiers, options, dateLib), date.getDate());
          if (!amharic) return label;
          const addOnMonth = dateLib?.format(date, "LLLL", options);
          return toAmharicDayLabel(
            addOnMonth ? label.replace(addOnMonth, amharicMonthName(date)) : label,
          );
        },
      }}
      onDayClick={(date, modifiers, event) => {
        if (!modifiers.disabled) play("select");
        onDayClick?.(date, modifiers, event);
      }}
      dir={direction === "rtl" ? "rtl" : undefined}
      {...props}
    />
  );
}
