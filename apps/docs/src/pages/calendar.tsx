import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function CalendarPage() {
  return (
    <DocPage
      eyebrow="Forms"
      title="Calendar"
      description="A month grid for picking a day, several days or a range, in the Gregorian or the Ethiopian calendar. It powers DatePicker and DateRangePicker and also works on its own."
    >
      <ImportSection code={`import { Calendar } from "@tibeb-ui/forms";`} />
      <Section
        title="Booking a visit"
        description="A single day beside the open times for it. Past days and Sundays are disabled, and the summary shows the same day in the Ethiopian calendar with formatDate."
      >
        <Example name="calendar/single" />
      </Section>
      <Section
        title="Range over two months"
        description='mode="range" picks a start and an end day, with a soft band between them. numberOfMonths shows months side by side; they stack on narrow screens.'
      >
        <Example name="calendar/range" />
      </Section>
      <Section
        title="Ethiopian calendar"
        description='calendar="ethiopic" shows the thirteen Ethiopian months, with Amharic names and Geʽez numerals by default, and names each day in Amharic. numerals="latn" switches to Latin digits. Selected values are still ordinary Date objects.'
      >
        <Example name="calendar/ethiopic" />
      </Section>
      <Section
        title="Localized and right to left"
        description='Pass a locale from react-day-picker/locale. Inside a right-to-left DirectionScope or DirectionProvider the grid, arrow keys and chevrons flip. captionLayout="dropdown" adds month and year lists for dates far away.'
      >
        <Example name="calendar/localized" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="Calendar props (common React DayPicker props)"
          rows={[
            {
              name: "calendar",
              type: '"gregorian" | "ethiopic"',
              default: '"gregorian"',
              description:
                "The calendar system of the grid. Ethiopic defaults to the am-ET locale and Geʽez numerals.",
            },
            {
              name: "mode",
              type: '"single" | "multiple" | "range"',
              description: "What can be selected. Pair it with selected and onSelect.",
            },
            {
              name: "selected / onSelect",
              type: "Date  ·  Date[]  ·  DateRange",
              description:
                "The selection, shaped by mode, and the handler that receives the next one. Add required to stop a single day from being unselected.",
            },
            {
              name: "numberOfMonths",
              type: "number",
              default: "1",
              description: "Months shown side by side, stacked on narrow screens.",
            },
            {
              name: "defaultMonth / month / onMonthChange",
              type: "Date  ·  (month: Date) => void",
              description: "The month shown first, or the shown month when controlled.",
            },
            {
              name: "startMonth / endMonth",
              type: "Date",
              description: "The first and last months that can be reached.",
            },
            {
              name: "disabled",
              type: "Matcher | Matcher[]",
              description:
                "Days that cannot be picked: dates, { before }, { after }, { dayOfWeek: [0, 6] } or a function.",
            },
            {
              name: "locale",
              type: "DayPickerLocale",
              description:
                "Month and day names, week start and labels, from react-day-picker/locale.",
            },
            {
              name: "captionLayout",
              type: '"label" | "dropdown" | "dropdown-months" | "dropdown-years"',
              default: '"label"',
              description:
                "Month and year lists in the caption. Set startMonth and endMonth with them.",
            },
            {
              name: "numerals",
              type: '"latn" | "geez" | "arab" | …',
              description:
                "Digits of the day numbers. The Ethiopian calendar uses Geʽez numerals unless this is set.",
            },
            {
              name: "weekStartsOn / showWeekNumber",
              type: "0–6  ·  boolean",
              description: "First day of the week (0 is Sunday) and a column of week numbers.",
            },
            {
              name: "showOutsideDays",
              type: "boolean",
              default: "true, false with several months",
              description:
                "Show the days of the previous and next month that fill the grid. Off when months sit side by side, where they would repeat.",
            },
            {
              name: "footer",
              type: "ReactNode",
              description: "Content under the grid, announced politely when it changes.",
            },
            {
              name: "classNames / components",
              type: "Partial<ClassNames>  ·  Partial<CustomComponents>",
              description:
                "Restyle or replace parts. Wrap CalendarDayButton to keep the built-in day styles.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "The month is a grid named by its month and year. Each day is a button whose name is the full date, with “Today” and “selected” added when they apply.",
          "Arrow keys move by day and week, Page Up and Page Down by month, Shift with them by year, and Home and End to the start and end of the week.",
          <>
            Today has a dot and bold text, and selected days are filled; in Windows High Contrast,
            where fills are dropped, selected days keep an outline. Disabled days are real disabled
            buttons, and the arrow keys skip them.
          </>,
          <>
            With <InlineCode>calendar="ethiopic"</InlineCode> the grid is named by the Amharic month
            and year, and each day by its full Amharic date, with “ዛሬ” (today) and “ተመርጧል”
            (selected) added when they apply.
          </>,
          <>
            Navigation buttons are named “Go to the Previous Month” and “Go to the Next Month”.
            Translate them with the <InlineCode>labels</InlineCode> prop, or pass a{" "}
            <InlineCode>locale</InlineCode> that includes them.
          </>,
        ]}
      />
    </DocPage>
  );
}
