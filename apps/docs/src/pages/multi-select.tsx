import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function MultiSelectPage() {
  return (
    <DocPage
      eyebrow="Forms"
      title="Multi-select"
      description="Choose several options from a searchable list, such as regions, tags or team members. The choices show as chips in the field."
    >
      <ImportSection code={`import { MultiSelect, type ComboboxOption } from "@tibeb-ui/forms";`} />
      <Section
        title="With a limit"
        description="The list stays open while choosing. Once maxSelected is reached the other options are disabled and a message says why."
      >
        <Example name="multi-select/regions" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="MultiSelect props (plus the Combobox list props)"
          rows={[
            {
              name: "value / defaultValue",
              type: "string[]",
              description: "Chosen values, in the order they were chosen.",
            },
            {
              name: "onValueChange",
              type: "(value: string[]) => void",
              description: "Called on every change.",
            },
            {
              name: "maxSelected",
              type: "number",
              description: "Most options that can be chosen.",
            },
            {
              name: "maxChips",
              type: "number",
              default: "3",
              description: 'Chips shown before "+N more".',
            },
            {
              name: "locale",
              type: "string",
              description: "Locale for joining the chosen labels in the accessible value.",
            },
            {
              name: "name",
              type: "string",
              description: "Submits each value with a native form.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          <>
            The field's value is read as a sentence, “Addis Ababa and Oromia”; the chips themselves
            are hidden from assistive technology so they are not read twice.
          </>,
          <>
            The list is marked <InlineCode>aria-multiselectable</InlineCode> and each option reports
            its chosen state with <InlineCode>aria-checked</InlineCode>.
          </>,
          "Enter or a click toggles an option. Escape or clicking outside closes the list and returns focus to the field.",
          "Clear all moves focus back to the search field, since the button goes away.",
        ]}
      />
    </DocPage>
  );
}
