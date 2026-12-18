import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function CalendarPage() {
  return (
    <DocPage
      eyebrow="Forms"
      title="Calendar"
      description="A month grid for picking a day, several days or a range. It is the calendar inside DatePicker and DateRangePicker, and can be placed on a page by itself."
    >
      <ImportSection code={`import { Calendar } from "@tibeb-ui/forms";`} />
      <Section
        title="Single day"
        description="The footer is announced as the selection changes. Here it shows the same day in the Ethiopian calendar with formatDate."
      >
        <Example name="calendar/single" />
      </Section>
      <Section
        title="Localized and right to left"
        description="Pass a locale from react-day-picker/locale and dir for right-to-left languages. The month and year lists help with dates far away."
      >
        <Example name="calendar/localized" />
      </Section>
      <Section
        title="Ethiopian calendar"
        description='calendar="ethiopic" shows the thirteen Ethiopian months, with Amharic names and Geʽez numerals by default. Day buttons are named in Amharic. Pass numerals="latn" for Latin digits. Selected values are still ordinary Date objects.'
      >
        <Example name="calendar/ethiopic" />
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
              name: "showOutsideDays",
              type: "boolean",
              default: "true",
              description: "Show the days of the previous and next month that fill the grid.",
            },
            {
              name: "footer",
              type: "ReactNode",
              description: "Content under the grid, announced politely when it changes.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "The month is a grid named by its month and year. Each day is a button whose name is the full date, with “Today” and “selected” added when they apply.",
          "Arrow keys move by day and week, Page Up and Page Down by month, Shift with them by year, and Home and End to the start and end of the week.",
          <>
            Today is shown with a dot and bold text, and the selected day with a filled background,
            so neither relies on color alone. Disabled days are real disabled buttons.
          </>,
          <>
            Navigation buttons are named “Go to the Previous Month” and “Go to the Next Month”.
            Translate them with the <InlineCode>labels</InlineCode> prop.
          </>,
        ]}
      />
    </DocPage>
  );
}
