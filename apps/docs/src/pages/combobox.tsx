import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function ComboboxPage() {
  return (
    <DocPage
      eyebrow="Forms"
      title="Combobox"
      description="A field that opens a searchable list and picks one option, for lists too long to scroll: people, branches, customers. For five or so options, use Select."
    >
      <ImportSection code={`import { Combobox, type ComboboxOption } from "@tibeb-ui/forms";`} />
      <Section
        title="People with avatars"
        description="An option's icon, here an avatar, shows in the list and in the field once chosen. The description is a second line that is also searched, so people can be found by their role."
      >
        <Example name="combobox/assignee" />
      </Section>
      <Section
        title="Groups and other languages"
        description="Options with the same group are listed under one heading. keywords adds search terms that are not shown, such as Amharic names and branch codes."
      >
        <Example name="combobox/branch" />
      </Section>
      <Section
        title="Server search"
        description="Turn off built-in filtering with shouldFilter={false}, load options in onSearchChange and set loading while they arrive. The chosen option keeps its label after new results replace the list."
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
              description: "The chosen option's value, or null for none.",
            },
            {
              name: "onValueChange",
              type: "(value: string | null) => void",
              description: "Called when an option is chosen.",
            },
            {
              name: "placeholder",
              type: "string",
              default: '"Select an option"',
              description: "Shown in the field when nothing is chosen.",
            },
            {
              name: "searchPlaceholder",
              type: "string",
              default: '"Search…"',
              description: "Placeholder of the search field in the list.",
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
              name: "onSearchChange",
              type: "(search: string) => void",
              description: "Called as the search text changes, to load options from a server.",
            },
            {
              name: "shouldFilter",
              type: "boolean",
              default: "true",
              description: "Set to false when options are already filtered, e.g. by the server.",
            },
            {
              name: "loading / loadingText",
              type: "boolean  ·  string",
              default: 'false  ·  "Loading…"',
              description: "Shows a loading row in place of the empty text.",
            },
            {
              name: "icon",
              type: "ReactNode",
              default: "Up-down chevron",
              description: "The icon at the end of the field.",
            },
            {
              name: "open / defaultOpen / onOpenChange",
              type: "boolean  ·  (open: boolean) => void",
              description: "The open state of the list, controlled or not.",
            },
            {
              name: "size / invalid / disabled",
              type: '"sm" | "md" | "lg"  ·  boolean',
              default: '"md"',
              description:
                "Field size and state. Inside a Field, invalid, disabled and required come from it.",
            },
            {
              name: "align / container",
              type: '"start" | "center" | "end"  ·  HTMLElement',
              default: '"start"',
              description: "Alignment of the list against the field, and where it portals to.",
            },
            {
              name: "name",
              type: "string",
              description: "Submits the value with a native form in a hidden input.",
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
          "When the list opens, the chosen option is highlighted, scrolled to the middle of the list and marked with a check. Disabled options are skipped by the arrow keys.",
          "Option icons and avatars are decorative; the label names the option, and the description is read after it.",
          "Choosing closes the list and returns focus to the field.",
        ]}
      />
    </DocPage>
  );
}
