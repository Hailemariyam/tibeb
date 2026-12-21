import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function TimePickerPage() {
  return (
    <DocPage
      eyebrow="Forms"
      title="Time picker"
      description="A field for a time of day: choose from times at a regular step, or type one such as “930” or “2:15 pm”. The value is always “HH:mm” in 24-hour form, whatever clock the locale shows."
    >
      <ImportSection code={`import { TimePicker } from "@tibeb-ui/forms";`} />
      <Section
        title="Business hours"
        description="minTime and maxTime limit the list, and step sets the gap between times. Typing filters the list and reads forms such as “930”, “9.30”, “14:30” or “2:15 pm”; a typed time between steps is offered as its own option."
      >
        <Example name="time-picker/appointment" />
      </Section>
      <Section
        title="With a date"
        description="Pair it with DatePicker for a moment in time. timeToMinutes and minutesToTime do the arithmetic, here a 30-minute pickup window."
      >
        <Example name="time-picker/date-time" />
      </Section>
      <Section
        title="24-hour clock"
        description="hourCycle forces a clock whatever the locale. With allowCustom={false} only listed times can be chosen, and name submits the value with a native form."
      >
        <Example name="time-picker/shift" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="TimePicker props"
          rows={[
            {
              name: "value / defaultValue",
              type: "string | null",
              description: '"HH:mm" in 24-hour form, or null for none.',
            },
            {
              name: "onValueChange",
              type: "(value: string | null) => void",
              description: "Called with the chosen time.",
            },
            {
              name: "step",
              type: "number",
              default: "30",
              description: "Minutes between listed times.",
            },
            {
              name: "minTime / maxTime",
              type: "string",
              default: '"00:00" / "23:59"',
              description: "The first and last times offered, also for typed times.",
            },
            {
              name: "locale",
              type: "string",
              description: "Formats times, e.g. en-US shows 2:30 PM, en-GB shows 14:30.",
            },
            {
              name: "hourCycle",
              type: '"h12" | "h23"',
              description: "Overrides the locale's clock.",
            },
            {
              name: "allowCustom",
              type: "boolean",
              default: "true",
              description: "Offer typed times that are not on the list.",
            },
            {
              name: "customLabel",
              type: "(time: string) => string",
              default: '"Use 9:10 AM"',
              description: "Text of the typed-time option.",
            },
            {
              name: "placeholder",
              type: "string",
              default: '"Pick a time"',
              description: "Shown in the field when no time is chosen.",
            },
            {
              name: "searchPlaceholder / searchLabel",
              type: "string",
              default: '"Type a time, like 9:30"  ·  "Search times"',
              description: "Placeholder and accessible name of the search field.",
            },
            {
              name: "emptyText",
              type: "ReactNode",
              default: '"No time matches. Type it like 9:30 or 14:30."',
              description: "Shown when nothing matches what was typed.",
            },
            {
              name: "name",
              type: "string",
              description: "Submits the HH:mm value with a native form.",
            },
            {
              name: "size / invalid / disabled / open / onOpenChange",
              type: "as in Combobox",
              description: "The other Combobox props, except options and icon.",
            },
          ]}
        />
      </Section>
      <Section title="Helpers">
        <PropsTable
          caption="Time helpers exported from @tibeb-ui/forms"
          rows={[
            {
              name: "parseTime(input)",
              type: 'string → "HH:mm" | null',
              description: "Reads what people type: 9, 930, 9:30 pm, 21.30.",
            },
            {
              name: "formatTime(value, locale?, hourCycle?)",
              type: "string",
              description: "Shows an HH:mm value in the locale's clock.",
            },
            {
              name: "timeToMinutes / minutesToTime",
              type: "number ↔ string",
              description: "Convert for arithmetic, such as an end time 90 minutes later.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "The field is a select-only combobox named by its label; the chosen time is read as its value.",
          <>
            Opening it moves focus to the search field. Arrow keys move through times, Enter chooses
            one, Escape closes without a change. Name the search field with{" "}
            <InlineCode>searchLabel</InlineCode> and say in the description which forms can be
            typed.
          </>,
          "When the list opens, the chosen time is highlighted and scrolled to the middle, with the times around it in view.",
          "Times are listed in the locale's own words and digits, and can be searched in either clock: “14:30”, “2:30” and “1430” all find 2:30 PM.",
        ]}
      />
    </DocPage>
  );
}
