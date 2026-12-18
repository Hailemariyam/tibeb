import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function TimePickerPage() {
  return (
    <DocPage
      eyebrow="Forms"
      title="Time picker"
      description="Choose a time of day from a list at a regular step, or type one. The value is always “HH:mm” in 24-hour form, whatever clock the locale shows."
    >
      <ImportSection code={`import { TimePicker } from "@tibeb-ui/forms";`} />
      <Section
        title="Business hours"
        description="Limit the list with minTime and maxTime. Typing filters the list and accepts forms such as “930”, “9.30”, “14:30” or “2:15 pm”; a typed time between steps is offered as its own option."
      >
        <Example name="time-picker/appointment" />
      </Section>
      <Section
        title="24-hour clock"
        description="Force a clock with hourCycle. With allowCustom={false} only listed times can be chosen. name submits the value with a native form."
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
              description: '"HH:mm" in 24-hour form.',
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
              name: "searchLabel",
              type: "string",
              description: "Accessible name of the search field.",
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
          "Times are listed in the locale's own words and digits, and searchable in either clock.",
        ]}
      />
    </DocPage>
  );
}
