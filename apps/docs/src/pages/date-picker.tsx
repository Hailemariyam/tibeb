import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function DatePickerPage() {
  return (
    <DocPage
      eyebrow="Forms"
      title="Date picker"
      description="A field that shows a date or a range and opens a calendar to change it. Use DatePicker for one day and DateRangePicker for a period."
    >
      <ImportSection
        code={`import { DatePicker, DateRangePicker, type DateRangeValue } from "@tibeb-ui/forms";`}
      />
      <Section
        title="Limits and disabled days"
        description="minDate and maxDate also stop the calendar from paging past them. Here weekends are disabled because banks settle on working days."
      >
        <Example name="date-picker/due-date" />
      </Section>
      <Section
        title="Far-away dates"
        description="For birthdays, the month and year lists are quicker than paging month by month."
      >
        <Example name="date-picker/birthday" />
      </Section>
      <Section
        title="Ranges and presets"
        description="The first day picked starts the range and the second ends it, in either order. Presets cover the common periods in one click."
      >
        <Example name="date-picker/range-presets" />
      </Section>
      <Section
        title="In a form"
        description="Map React Hook Form's onChange to onValueChange. Validation waits until the calendar closes, so no error appears while the user is still choosing."
      >
        <Example name="date-picker/leave-form" />
      </Section>
      <Section
        title="Ethiopian calendar"
        description='calendar="ethiopic" shows and picks dates in the Ethiopian calendar, and the field shows the Ethiopian date. Here calendarProps sets Latin digits. The value is still a Date, so storage and APIs do not change.'
      >
        <Example name="date-picker/ethiopic" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="DatePicker and DateRangePicker props"
          rows={[
            {
              name: "calendar",
              type: '"gregorian" | "ethiopic"',
              default: '"gregorian"',
              description:
                "Show and pick dates in the Ethiopian calendar. The field text follows, e.g. “6 መጋቢት 2018”.",
            },
            {
              name: "value / defaultValue",
              type: "Date | null  ·  { from: Date; to: Date } | null",
              description: "The picked date or range. null means none.",
            },
            {
              name: "onValueChange",
              type: "(value) => void",
              description: "Called with the new date, or the range once both ends are picked.",
            },
            {
              name: "minDate / maxDate",
              type: "Date",
              description: "Earliest and latest days that can be picked.",
            },
            {
              name: "disabledDates",
              type: "Matcher | Matcher[]",
              description: "Other days that cannot be picked.",
            },
            {
              name: "formatOptions",
              type: "Intl.DateTimeFormatOptions",
              default: '{ dateStyle: "medium" }',
              description: "How the field shows the value.",
            },
            {
              name: "locale",
              type: "DayPickerLocale",
              description: "Translates the calendar and the field text.",
            },
            {
              name: "calendarProps",
              type: "PickerCalendarProps",
              description:
                "Calendar options such as captionLayout, weekStartsOn or showWeekNumber.",
            },
            {
              name: "name",
              type: "string",
              description:
                "Submits the value with a native form as an ISO 8601 date (2026-03-04) or interval (2026-03-04/2026-03-10).",
            },
            {
              name: "clearable",
              type: "boolean",
              default: "false",
              description: "DatePicker only. Adds a Clear button under the calendar.",
            },
            {
              name: "presets",
              type: "{ label: string; value: DateRangeValue }[]",
              description: "DateRangePicker only. One-click ranges beside the calendar.",
            },
            {
              name: "numberOfMonths",
              type: "number",
              default: "2, or 1 on narrow screens",
              description: "DateRangePicker only. Months shown side by side.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          <>
            The field is a select-only combobox, like Select: the label names it and the date is
            read as its value (“Payment due, combobox, Mar 4, 2026”). It joins the surrounding{" "}
            <InlineCode>Field</InlineCode> for its description, error and required state.
          </>,
          "Opening it moves focus to the picked day, or today. Picking a day closes the calendar and returns focus to the field; Escape closes it without a change.",
          "The calendar popover is a dialog named by the field label.",
          "While choosing a range, a live message says whether the start or the end date is expected next.",
          "Range picks are only saved once both ends are chosen, so closing halfway keeps the previous range.",
        ]}
      />
    </DocPage>
  );
}
