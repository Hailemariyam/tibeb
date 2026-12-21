import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function MultiSelectPage() {
  return (
    <DocPage
      eyebrow="Forms"
      title="Multi-select"
      description="A field that opens a searchable list where several options can be chosen, such as regions, tags or languages. The choices show as chips in the field."
    >
      <ImportSection code={`import { MultiSelect, type ComboboxOption } from "@tibeb-ui/forms";`} />
      <Section
        title="With a limit"
        description="The list stays open while choosing, and its footer counts the choices. Once maxSelected is reached the other options are disabled and the footer says why."
      >
        <Example name="multi-select/regions" />
      </Section>
      <Section
        title="Groups and overflow"
        description='maxChips caps the chips in the field and sums up the rest as "+2 more". Groups and keywords work as in Combobox, so each language is found in its own script too.'
      >
        <Example name="multi-select/languages" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="MultiSelect props"
          rows={[
            {
              name: "options",
              type: "ComboboxOption[]",
              description:
                "{ value, label, description?, keywords?, group?, disabled?, icon? }, as in Combobox.",
            },
            {
              name: "value / defaultValue",
              type: "string[]",
              default: "[]",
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
              description:
                "Most options that can be chosen. The rest are disabled once it is reached.",
            },
            {
              name: "maxChips",
              type: "number",
              default: "3",
              description: 'Chips shown in the field before "+N more".',
            },
            {
              name: "placeholder / searchPlaceholder / searchLabel / emptyText",
              type: "string  ·  ReactNode",
              default: '"Select options"  ·  "Search…"  ·  "Search"  ·  "No results."',
              description: "Texts of the field and the search, as in Combobox.",
            },
            {
              name: "onSearchChange / shouldFilter / loading",
              type: "(search: string) => void  ·  boolean  ·  boolean",
              description: "For options loaded from a server as the user types.",
            },
            {
              name: "labels",
              type: "MultiSelectLabels",
              description:
                "The “+N more” chip, the “2 of 5 selected” count, the limit message and Clear all, for translation.",
            },
            {
              name: "locale",
              type: "string",
              description: "Locale for joining the chosen labels in the accessible value.",
            },
            {
              name: "open / defaultOpen / onOpenChange",
              type: "boolean  ·  (open: boolean) => void",
              description: "The open state of the list, controlled or not.",
            },
            {
              name: "name",
              type: "string",
              description: "Submits each value with a native form, one hidden input per value.",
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
          "The footer's count and the limit message are a polite live region, so each change is confirmed without moving focus.",
          "Clear all moves focus back to the search field, since the button goes away.",
        ]}
      />
    </DocPage>
  );
}
