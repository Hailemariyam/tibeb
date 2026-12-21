import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function CascadingSelectPage() {
  return (
    <DocPage
      eyebrow="Forms"
      title="Cascading select"
      description="A field for a choice in a hierarchy, such as region, zone and woreda: open one level at a time, or search every level at once and pick a whole path."
    >
      <ImportSection code={`import { CascadingSelect } from "@tibeb-ui/forms";`} />
      <Section
        title="Region, zone, woreda"
        description="The list opens at the level of the current choice. Options with a chevron open their level, with a count of what is inside, and Back returns. Typing searches every level and lists whole paths, matching keywords such as Amharic names too."
      >
        <Example name="cascading-select/location" />
      </Section>
      <Section
        title="Any level, loaded on demand"
        description="changeOnSelect adds an “All of …” item to each level so a parent can be chosen. Mark options with hasChildren and pass loadChildren to fetch a level when it opens."
      >
        <Example name="cascading-select/categories" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="CascadingSelect props"
          rows={[
            {
              name: "options",
              type: "CascadeOption[]",
              description:
                "The first level. Options have value, label, and optional description, keywords, disabled, children and hasChildren.",
            },
            {
              name: "value / defaultValue",
              type: "string[] | null",
              description: "The chosen path of values from the first level down.",
            },
            {
              name: "onValueChange",
              type: "(path, options) => void",
              description: "Called with the path and the options along it.",
            },
            {
              name: "changeOnSelect",
              type: "boolean",
              default: "false",
              description: "Let any level be chosen, not only the last.",
            },
            {
              name: "loadChildren",
              type: "(option, path) => Promise<CascadeOption[]>",
              description: "Loads a level the first time it opens.",
            },
            {
              name: "separator",
              type: "string",
              default: '" / "',
              description: "Joins the labels in the field.",
            },
            {
              name: "displayValue",
              type: "(options) => ReactNode",
              description: "Renders the chosen path in the field, e.g. only the last label.",
            },
            {
              name: "name",
              type: "string",
              description: "Submits the last value of the path with a native form.",
            },
            {
              name: "placeholder / searchPlaceholder / searchLabel / emptyText",
              type: "string  ·  ReactNode",
              default: '"Select an option"  ·  "Search all levels…"  ·  "Search"  ·  "No results."',
              description: "Texts of the field and the search.",
            },
            {
              name: "labels",
              type: "Partial<CascadingSelectLabels>",
              description: "Back, level and loading texts and announcements, for translation.",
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
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "The field is a select-only combobox named by its label; the chosen path is read as its value.",
          <>
            In the list, Right opens the level of the highlighted option and Left goes back, as do
            the Back item and Enter. Options that open a level are read with their size, such as
            “Amhara, 4 options”.
          </>,
          "Opening a level is announced with its name and size, and going back to the top says “First level”.",
          "Search results are read as whole paths, “Addis Ababa / Bole”; the parents are only dimmed visually.",
          <>
            Translate the announcements with <InlineCode>labels</InlineCode> and name the search
            field with <InlineCode>searchLabel</InlineCode>.
          </>,
        ]}
      />
    </DocPage>
  );
}
