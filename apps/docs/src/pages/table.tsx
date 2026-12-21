import { InlineCode } from "../components/code-block.js";
import {
  AccessibilityNotes,
  DocPage,
  ImportSection,
  Prose,
  Section,
} from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";
import { href } from "../router.js";

export function TablePage() {
  return (
    <DocPage
      eyebrow="Data display"
      title="Table"
      description="Semantic table parts with calm styling: column and row headers, numeric columns that line up, a footer for totals, and a container that scrolls on small screens."
    >
      <ImportSection
        code={`import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@tibeb-ui/ui";`}
      />
      <Section
        title="Invoices"
        description="Amounts are formatted with Intl and set numeric, so they align to the end with tabular figures. The first cell of each row is its header. On narrow screens the method column hides and the table scrolls."
      >
        <Example name="table/invoices" />
        <Prose>
          <p>
            Need sorting, filtering, pagination or row actions? Use{" "}
            <a href={href("/components/data-table")}>Data table</a>, which builds on the same look
            with TanStack Table.
          </p>
        </Prose>
      </Section>
      <Section
        title="Selectable rows"
        description='Put a Checkbox in the first cell and set data-state="selected" on the row for the selected fill. The header checkbox selects all and shows a partial state.'
      >
        <Example name="table/selection" />
      </Section>
      <Section
        title="Compact and striped"
        description="Classes change the density and add stripes: smaller text and padding on the table, and a fill on every other body row."
      >
        <Example name="table/compact" />
      </Section>
      <Section
        title="Right to left"
        description='Alignment is logical, so in a right-to-left scope an Arabic table mirrors: text starts on the right and numbers line up on the left. Amharic is written left to right, so an Amharic table needs only lang="am".'
      >
        <Example name="table/rtl" />
      </Section>
      <Section title="Props" description="Every part also accepts the attributes of its element.">
        <PropsTable
          caption="Table props"
          rows={[
            {
              name: "containerClassName",
              type: "string",
              description:
                "Classes for the scroll container around the table, such as a border, a background or a max height.",
            },
            {
              name: "aria-label / aria-labelledby",
              type: "string",
              description:
                "Name the table when it has no TableCaption. The scroll container borrows the name while it scrolls.",
            },
          ]}
        />
        <PropsTable
          caption="TableHead and TableCell props"
          rows={[
            {
              name: "numeric",
              type: "boolean",
              default: "false",
              description:
                "Align to the end with tabular figures. Set it on the header and the cells of a column.",
            },
            {
              name: "scope",
              type: '"col" | "row" | ...',
              default: '"col" in TableHeader, else "row"',
              description: "TableHead only. Which cells the header labels.",
            },
          ]}
        />
        <PropsTable
          caption="TableRow attributes"
          rows={[
            {
              name: "data-state",
              type: '"selected"',
              description:
                "Shows the row as selected with the muted fill, and an outline in Windows High Contrast.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          <>
            Name every table with a <InlineCode>TableCaption</InlineCode> (add{" "}
            <InlineCode>sr-only</InlineCode> to hide it visually) or an{" "}
            <InlineCode>aria-label</InlineCode>.
          </>,
          "When the table is wider than its container, the container becomes a focusable region named after the table, so keyboard users can Tab to it and scroll with the arrow keys. When it fits, it adds no tab stop.",
          "TableHead sets scope: column headers in TableHeader, row headers in body and footer rows. Make the cell that identifies each row (an invoice number, a name) a TableHead.",
          "The selected fill is not the only cue: the row's checkbox states it, and Windows High Contrast adds an outline.",
          "Use a table for data with rows and columns, not for layout. On phones, hide less important columns rather than squeezing every one in.",
        ]}
      />
    </DocPage>
  );
}
