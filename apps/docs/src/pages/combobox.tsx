import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function ComboboxPage() {
  return (
    <DocPage
      eyebrow="Forms"
      title="Combobox"
      description="Choose one option from a long list by typing to filter it: branches, customers, countries. For a short list of five or so, use Select."
    >
      <ImportSection code={`import { Combobox, type ComboboxOption } from "@tibeb-ui/forms";`} />
      <Section
        title="Grouped and searchable"
        description="Options are searched by label, description and keywords, so people can find a branch by its Amharic name or code."
      >
        <Example name="combobox/branch" />
      </Section>
      <Section
        title="Server search"
        description="Turn off built-in filtering with shouldFilter={false}, load options in onSearchChange and show loading while they arrive. The chosen option keeps its label even after new results replace the list."
      >
        <Example name="combobox/async" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="Combobox props"
          rows={[
            {
              name: "options",
              type: "ComboboxOption[]",
              description:
                "{ value, label, description?, keywords?, group?, disabled?, icon? }. Keep labels unique.",
            },
            {
              name: "value / defaultValue",
              type: "string | null",
              description: "The chosen option's value.",
            },
            {
              name: "onValueChange",
              type: "(value: string | null) => void",
              description: "Called when an option is chosen.",
            },
            {
              name: "searchLabel",
              type: "string",
              default: '"Search"',
              description: 'Accessible name of the search field, e.g. "Search branches".',
            },
            {
              name: "emptyText",
              type: "ReactNode",
              default: '"No results."',
              description: "Shown when nothing matches. Suggest what to try instead.",
            },
            {
              name: "onSearchChange / shouldFilter / loading",
              type: "(search) => void  ·  boolean  ·  boolean",
              description: "For options loaded from a server as the user types.",
            },
            {
              name: "name",
              type: "string",
              description: "Submits the value with a native form.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "The field is a select-only combobox named by its label; the chosen option is read as its value.",
          <>
            Opening it moves focus to the search field, which is a combobox controlling the list.
            Arrow keys move through options, Enter chooses one, Escape closes without a change. Name
            the search field with <InlineCode>searchLabel</InlineCode>.
          </>,
          "The chosen option is highlighted when the list opens and marked with a check.",
          "Choosing closes the list and returns focus to the field.",
        ]}
      />
    </DocPage>
  );
}
