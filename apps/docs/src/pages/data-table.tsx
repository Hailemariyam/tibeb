import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function DataTablePage() {
  return (
    <DocPage
      eyebrow="Tables"
      title="Data table"
      description="A TanStack-powered table that people sort, search, filter, page, rearrange, export and act on in bulk, from rows in memory or pages served by your API."
    >
      <ImportSection
        code={`import { DataTable, CsvImportDialog, createColumnHelper } from "@tibeb-ui/tables";`}
      />
      <Section
        title="Search, filters and bulk actions"
        description="Sort from the column headers, search text and number columns, and narrow by status or city: each facet lists how many rows match a value and names its choices on the button. Choosing rows opens a bar of bulk actions; Export and Columns cover CSV or JSON downloads, hidden or reordered columns and row density."
      >
        <Example name="data-table/invoices" />
      </Section>
      <Section
        title="Server data, export and import"
        description="With server, paging, sorting, search and filters become one query for your API, and search waits for typing to pause. The current rows stay in place, dimmed, while the next page loads; a failed request shows a retry button, and fetchAll lets Export include every matching row. Import walks through upload, column matching and review."
      >
        <Example name="data-table/server" />
      </Section>
      <Section
        title="Grid view"
        description="With renderCard the rows can also show as cards. A Table/Grid switch joins the toolbar and a Sort menu stands in for the column headers; search, filters, selection, paging and export work the same in both views."
      >
        <Example name="data-table/books" />
      </Section>
      <Section
        title="Loading and empty"
        description="While data loads, placeholder rows keep the table's shape and follow each column's alignment. An empty table says so in your words; when a search or filter hides every row, it offers to reset them."
      >
        <Example name="data-table/team" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="DataTable props"
          rows={[
            {
              name: "columns",
              type: "ColumnDef<T>[]",
              description:
                "TanStack column definitions. Build them once (outside the component or in a lazy state initializer) so cells keep their state.",
            },
            { name: "data", type: "T[]", description: "The rows." },
            {
              name: "caption",
              type: "ReactNode",
              description: "Names the table and its scroll region. hideCaption hides it visually.",
            },
            {
              name: "getRowId / getRowLabel",
              type: "(row) => string",
              description:
                "A stable id, and a short name used in checkbox labels: “Select INV-1042”.",
            },
            {
              name: "renderCard",
              type: "(row, { checkbox, selected }) => ReactNode",
              description:
                "Show rows as cards, with a Table/Grid switch and a Sort menu in grid view.",
            },
            {
              name: "view / defaultView / onViewChange",
              type: '"table" | "grid"',
              description: "The view, controlled or not. Defaults to the table.",
            },
            {
              name: "searchable",
              type: "boolean",
              description:
                "Show a search field across columns. Opt a column out with enableGlobalFilter: false.",
            },
            {
              name: "facets",
              type: "{ columnId, title, options }[]",
              description: "Multi-choice filter menus with counts.",
            },
            {
              name: "selectable / bulkActions",
              type: "boolean · (rows, clear) => ReactNode",
              description: "A checkbox column, and actions shown while rows are chosen.",
            },
            {
              name: "pagination",
              type: "boolean",
              default: "true",
              description:
                "Split rows into pages. Turn it off for short report tables that show every row. Server tables always page.",
            },
            {
              name: "pageSize / pageSizeOptions",
              type: "number · number[]",
              default: "10 · [10, 20, 50]",
              description: "Rows per page and the choices offered.",
            },
            {
              name: "initialSorting",
              type: "SortingState",
              description: 'e.g. [{ id: "issued", desc: true }].',
            },
            {
              name: "columnVisibility",
              type: "boolean",
              default: "true",
              description: "Show the menu that hides columns.",
            },
            {
              name: "server",
              type: "{ rowCount; onQueryChange; searchDelay? }",
              description:
                "Load pages from an API. onQueryChange receives { pageIndex, pageSize, sorting, globalFilter, columnFilters } on mount and after every change; pass that page as data and the total as rowCount. Facet options take a count from your server.",
            },
            {
              name: "exportOptions",
              type: "{ filename; formats?; fetchAll?; onExport? }",
              description:
                "An Export menu for the selection, the page or every matching row, as CSV (with a byte order mark and formula escaping) or JSON. Server tables need fetchAll for every row; onExport takes over the download, for example to start a server job.",
            },
            {
              name: "columnOrdering",
              type: "boolean",
              default: "false",
              description:
                "Adds Reorder columns… to the Columns menu: a dialog that shows, hides and moves columns with buttons, announcing each change.",
            },
            {
              name: "densityControl / defaultDensity",
              type: '"compact" | "comfortable" | "spacious"',
              default: '"comfortable"',
              description: "Row height choices in the Columns menu, and the starting density.",
            },
            {
              name: "error / onRetry",
              type: "ReactNode | true / () => void",
              description: "Show a load failure in the table with a Try again button.",
            },
            {
              name: "onRowClick",
              type: "(row: T) => void",
              description:
                "A mouse shortcut for opening a row; clicks on links, buttons and checkboxes inside are ignored. Give each row a link too, for keyboard and screen reader users.",
            },
            {
              name: "maxHeight",
              type: "string",
              description:
                'Limit the height, e.g. "32rem"; the header row stays in view while rows scroll.',
            },
            {
              name: "loading",
              type: "boolean",
              description: "Placeholder rows; the table is marked busy.",
            },
            {
              name: "toolbar",
              type: "ReactNode",
              description: "Extra toolbar content, such as a “New invoice” button.",
            },
            {
              name: "gridClassName",
              type: "string",
              description:
                "Classes for the grid of cards, for example to change the number of columns.",
            },
            {
              name: "labels / locale",
              type: "DataTableLabels · string",
              description: "Every visible and announced string, and the locale for counts.",
            },
          ]}
        />
      </Section>
      <Section title="Column options">
        <PropsTable
          caption="Column meta read by DataTable"
          rows={[
            {
              name: "meta.align",
              type: '"start" | "center" | "end"',
              description: "Align numbers and money to the end.",
            },
            {
              name: "meta.title",
              type: "string",
              description: "The column's name in menus when its header is not plain text.",
            },
            {
              name: "meta.className",
              type: "string",
              description: "Classes for the column's cells, such as a fixed width.",
            },
            {
              name: "meta.exportValue",
              type: "(row: T) => unknown",
              description:
                "The value written to exports when it differs from the column's raw value, such as a formatted date.",
            },
            {
              name: "meta.export",
              type: "boolean",
              default: "true",
              description:
                "Set false to leave a column out of exports. Display columns without an accessor are always left out.",
            },
          ]}
        />
      </Section>
      <Section
        title="CSV import"
        description="CsvImportDialog matches the file's headings to your fields by name or alias, lets people correct the matches, then lists every problem by line before importing the valid rows."
      >
        <PropsTable
          caption="CsvImportDialog props"
          rows={[
            {
              name: "fields",
              type: "CsvImportField[]",
              description:
                "{ key, label, required?, aliases?, validate?, parse?, example? } for each value a row becomes.",
            },
            {
              name: "onImport",
              type: "(records) => void | Promise<void>",
              description:
                "Save the valid rows. Throw to keep the dialog open with the error; resolve to close it.",
            },
            {
              name: "open / onOpenChange",
              type: "boolean / (open) => void",
              description: "Controlled open state.",
            },
            {
              name: "templateFilename",
              type: "string",
              description: "Offer a template CSV with the headings and an example row.",
            },
            {
              name: "maxRows",
              type: "number",
              default: "5000",
              description: "Refuse larger files with a message.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          <>
            The table has a caption, column headers with <InlineCode>scope</InlineCode>, and{" "}
            <InlineCode>aria-sort</InlineCode> on sortable columns. Sort buttons sit inside the
            headers.
          </>,
          "Sorting, searching and filtering are announced politely, e.g. “Sorted by Amount, descending” and “12 results”.",
          "The search field clears with Escape or its Clear search button, and focus stays in the field. A facet button with choices is named like “Status, 2 chosen”, and its menu ends with Clear filter.",
          "Checkboxes are named after their row; the header checkbox is mixed when some rows on the page are chosen.",
          "Wide tables scroll inside a focusable region named after the caption, so keyboard users can scroll sideways. Rows fade out at an edge that hides more columns, on the correct side in right-to-left layouts too.",
          "Give icon-only actions in cells a label that names the row, such as “Actions for INV-1042”.",
          "Exports, load errors and column moves are announced; the reorder dialog keeps focus on the moved column.",
          "Row clicks are only a shortcut: keep a link or button in each row for keyboard and screen reader users.",
          "The import dialog names its steps, reports file problems in an alert and lists every invalid row as text.",
        ]}
      />
    </DocPage>
  );
}
