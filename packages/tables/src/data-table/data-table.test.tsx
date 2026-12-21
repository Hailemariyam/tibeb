import { SoundProvider } from "@tibeb-ui/sound";
import { Button } from "@tibeb-ui/ui";
import { formatCurrency } from "@tibeb-ui/utils";
import { act, render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createColumnHelper } from "@tanstack/react-table";
import { useState, type ReactNode } from "react";
import {
  DataTable,
  type DataTableExportRequest,
  type DataTableProps,
  type DataTableQuery,
} from "./data-table.js";

interface Invoice {
  id: string;
  customer: string;
  status: "paid" | "pending" | "overdue";
  amount: number;
}

const customers = [
  "Selam Coffee Export",
  "Abay Textiles",
  "Tana Logistics",
  "Lalibela Tours",
  "Harar Spice House",
];
const statuses: Invoice["status"][] = ["paid", "pending", "overdue"];

const invoices: Invoice[] = Array.from({ length: 25 }, (_, index) => ({
  id: `INV-${1001 + index}`,
  customer: customers[index % customers.length]!,
  status: statuses[index % statuses.length]!,
  // Distinct amounts so sorting is unambiguous.
  amount: 1200 + ((index * 7919) % 50_000),
}));

const column = createColumnHelper<Invoice>();
const columns = [
  column.accessor("id", { header: "Invoice" }),
  column.accessor("customer", { header: "Customer" }),
  column.accessor("status", { header: "Status", enableGlobalFilter: false }),
  column.accessor("amount", {
    header: "Amount",
    meta: { align: "end" },
    cell: (info) => formatCurrency(info.getValue(), "ETB", { locale: "en-US" }),
  }),
];

function renderTable(props: Partial<DataTableProps<Invoice>> = {}) {
  return render(
    <DataTable
      caption="Invoices"
      columns={columns}
      data={invoices}
      getRowId={(row) => row.id}
      getRowLabel={(row) => row.id}
      {...props}
    />,
  );
}

function bodyRows() {
  const table = screen.getByRole("table", { name: "Invoices" });
  return within(table).getAllByRole("row").slice(1);
}

describe("DataTable", () => {
  it("renders a captioned table in a focusable region and pages through rows", async () => {
    const user = userEvent.setup();
    renderTable();
    const region = screen.getByRole("region", { name: "Invoices" });
    expect(region).toHaveAttribute("tabindex", "0");
    expect(screen.getAllByRole("columnheader").map((th) => th.textContent)).toEqual([
      "Invoice",
      "Customer",
      "Status",
      "Amount",
    ]);
    expect(bodyRows()).toHaveLength(10);
    expect(screen.getByText("Page 1 of 3")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByText("Page 2 of 3")).toBeInTheDocument();
    expect(bodyRows()[0]).toHaveTextContent("INV-1011");

    await user.click(screen.getByRole("button", { name: "Last page" }));
    expect(bodyRows()).toHaveLength(5);
    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
  });

  it("sorts from the column header and announces the order", async () => {
    const user = userEvent.setup();
    renderTable();
    const amount = screen.getByRole("columnheader", { name: "Amount" });
    expect(amount).toHaveAttribute("aria-sort", "none");

    await user.click(within(amount).getByRole("button", { name: "Amount" }));
    // Numbers sort high to low first, as TanStack does by default.
    expect(amount).toHaveAttribute("aria-sort", "descending");
    expect(screen.getByRole("status")).toHaveTextContent("Sorted by Amount, descending");
    const highest = [...invoices].sort((a, b) => b.amount - a.amount)[0]!;
    expect(bodyRows()[0]).toHaveTextContent(highest.id);

    await user.click(within(amount).getByRole("button", { name: "Amount" }));
    expect(amount).toHaveAttribute("aria-sort", "ascending");
    const lowest = [...invoices].sort((a, b) => a.amount - b.amount)[0]!;
    expect(bodyRows()[0]).toHaveTextContent(lowest.id);
  });

  it("searches across columns and announces the result count", async () => {
    const user = userEvent.setup();
    renderTable({ searchable: true });
    await user.type(screen.getByRole("searchbox", { name: "Search" }), "tana");
    expect(bodyRows()).toHaveLength(5);
    expect(screen.getByRole("status")).toHaveTextContent("5 results");
    expect(screen.getByText("Page 1 of 1")).toBeInTheDocument();

    await user.type(screen.getByRole("searchbox", { name: "Search" }), "zzz");
    expect(screen.getByText("No rows match.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Reset filters" }));
    expect(bodyRows()).toHaveLength(10);
    expect(screen.getByRole("status")).toHaveTextContent("25 results");
  });

  it("filters by facet values with counts", async () => {
    const user = userEvent.setup();
    renderTable({
      facets: [
        {
          columnId: "status",
          title: "Status",
          options: [
            { label: "Paid", value: "paid" },
            { label: "Pending", value: "pending" },
            { label: "Overdue", value: "overdue" },
          ],
        },
      ],
    });
    // The sort button in the Status header shares the name; the filter opens a menu.
    await user.click(screen.getByRole("button", { name: "Status", expanded: false }));
    const overdue = screen.getByRole("menuitemcheckbox", { name: /Overdue/ });
    expect(overdue).toHaveTextContent("8");
    await user.click(overdue);
    // The menu stays open to choose more than one value.
    expect(screen.getByRole("menu")).toBeInTheDocument();
    await user.click(screen.getByRole("menuitemcheckbox", { name: /Paid/ }));
    await user.keyboard("{Escape}");

    expect(screen.getByRole("button", { name: "Status, 2 chosen" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("17 results");
    for (const row of bodyRows()) expect(row).not.toHaveTextContent("pending");

    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByRole("status")).toHaveTextContent("25 results");
  });

  it("clears the search with its button or Escape, keeping focus in the field", async () => {
    const user = userEvent.setup();
    renderTable({ searchable: true });
    const search = screen.getByRole("searchbox", { name: "Search" });
    expect(screen.queryByRole("button", { name: "Clear search" })).not.toBeInTheDocument();
    await user.type(search, "tana");
    expect(bodyRows()).toHaveLength(5);

    await user.click(screen.getByRole("button", { name: "Clear search" }));
    expect(search).toHaveValue("");
    expect(search).toHaveFocus();
    expect(bodyRows()).toHaveLength(10);

    await user.type(search, "harar{Escape}");
    expect(search).toHaveValue("");
    expect(bodyRows()).toHaveLength(10);
  });

  it("names chosen facet values on the button and clears them from the menu", async () => {
    const user = userEvent.setup();
    renderTable({
      facets: [
        {
          columnId: "status",
          title: "Status",
          options: [
            { label: "Paid", value: "paid" },
            { label: "Pending", value: "pending" },
            { label: "Overdue", value: "overdue" },
          ],
        },
      ],
    });
    await user.click(screen.getByRole("button", { name: "Status", expanded: false }));
    expect(screen.queryByRole("menuitem", { name: "Clear filter" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("menuitemcheckbox", { name: /Overdue/ }));
    await user.keyboard("{Escape}");

    const trigger = screen.getByRole("button", { name: "Status, 1 chosen" });
    expect(trigger).toHaveTextContent("Overdue");
    await user.click(trigger);
    await user.click(screen.getByRole("menuitem", { name: "Clear filter" }));
    expect(screen.getByRole("button", { name: "Status", expanded: false })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("25 results");
  });

  it("selects rows and passes them to bulk actions", async () => {
    const user = userEvent.setup();
    const remind = vi.fn<(rows: Invoice[]) => void>();
    renderTable({
      selectable: true,
      bulkActions: (rows, clear) => (
        <Button
          size="sm"
          onClick={() => {
            remind(rows);
            clear();
          }}
        >
          Send reminders
        </Button>
      ),
    });
    expect(screen.getByText("0 of 25 selected")).toBeInTheDocument();
    await user.click(screen.getByRole("checkbox", { name: "Select INV-1002" }));
    await user.click(screen.getByRole("checkbox", { name: "Select INV-1004" }));
    expect(bodyRows()[1]).toHaveAttribute("data-state", "selected");
    expect(screen.getAllByText("2 of 25 selected")).toHaveLength(2);
    const all = screen.getByRole("checkbox", { name: "Select all rows on this page" });
    expect(all).toHaveAttribute("aria-checked", "mixed");

    await user.click(screen.getByRole("button", { name: "Send reminders" }));
    expect(remind.mock.calls[0]![0].map((row) => row.id)).toEqual(["INV-1002", "INV-1004"]);
    expect(screen.queryByRole("button", { name: "Send reminders" })).not.toBeInTheDocument();

    await user.click(all);
    expect(screen.getAllByText("10 of 25 selected")).toHaveLength(2);
    await user.click(screen.getByRole("button", { name: "Clear selection" }));
    expect(screen.getByText("0 of 25 selected")).toBeInTheDocument();
  });

  it("hides columns from the columns menu", async () => {
    const user = userEvent.setup();
    renderTable();
    await user.click(screen.getByRole("button", { name: "Columns" }));
    await user.click(screen.getByRole("menuitemcheckbox", { name: "Customer" }));
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("columnheader", { name: "Customer" })).not.toBeInTheDocument();
    expect(screen.getAllByRole("columnheader")).toHaveLength(3);
  });

  it("shows every row without paging controls when pagination is off", () => {
    renderTable({ pagination: false });
    // The header row plus all 25 invoices.
    expect(screen.getAllByRole("row")).toHaveLength(26);
    expect(screen.queryByRole("button", { name: "Next page" })).not.toBeInTheDocument();
    expect(screen.queryByText("Rows per page")).not.toBeInTheDocument();
  });

  it("changes the page size", async () => {
    const user = userEvent.setup();
    renderTable();
    await user.click(screen.getByRole("combobox", { name: "Rows per page" }));
    await user.click(screen.getByRole("option", { name: "20" }));
    expect(bodyRows()).toHaveLength(20);
    expect(screen.getByText("Page 1 of 2")).toBeInTheDocument();
  });

  it("shows placeholder rows while loading and a message when empty", () => {
    const { rerender } = renderTable({ loading: true, pageSize: 5 });
    expect(screen.getByRole("table")).toHaveAttribute("aria-busy", "true");
    expect(bodyRows()).toHaveLength(5);
    expect(screen.getByText("Loading…")).toBeInTheDocument();

    rerender(
      <DataTable
        caption="Invoices"
        columns={columns}
        data={[]}
        labels={{ empty: "No invoices yet." }}
      />,
    );
    expect(screen.getByText("No invoices yet.")).toBeInTheDocument();
    expect(screen.getByText("Page 1 of 1")).toBeInTheDocument();
  });

  it("plays a sound when sorting", async () => {
    const user = userEvent.setup();
    const engine = { play: vi.fn(), setVolume: vi.fn(), setSounds: vi.fn(), supported: true };
    render(
      <SoundProvider engine={engine} storageKey={null}>
        <DataTable caption="Invoices" columns={columns} data={invoices} />
      </SoundProvider>,
    );
    await act(async () => {
      await user.click(screen.getByRole("button", { name: "Customer" }));
    });
    expect(engine.play).toHaveBeenCalledWith("select");
  });
});

describe("DataTable exports", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("exports every matching row with the visible columns", async () => {
    const user = userEvent.setup();
    const onExport = vi.fn<(request: DataTableExportRequest<Invoice>) => void>();
    renderTable({ searchable: true, exportOptions: { filename: "invoices", onExport } });
    await user.type(screen.getByRole("searchbox", { name: "Search" }), "tana");

    await user.click(screen.getByRole("button", { name: "Export" }));
    const csv = screen.getByRole("group", { name: "CSV" });
    expect(
      within(screen.getByRole("group", { name: "JSON" })).getAllByRole("menuitem"),
    ).toHaveLength(2);
    await user.click(within(csv).getByRole("menuitem", { name: "All matching rows (5)" }));

    await waitFor(() => expect(onExport).toHaveBeenCalledTimes(1));
    const request = onExport.mock.calls[0]![0];
    expect(request).toMatchObject({ format: "csv", scope: "all", filename: "invoices.csv" });
    expect(request.columns.map((column) => column.title)).toEqual([
      "Invoice",
      "Customer",
      "Status",
      "Amount",
    ]);
    expect(request.rows.map((row) => row.customer)).toEqual(Array(5).fill("Tana Logistics"));
    expect(screen.getByRole("status")).toHaveTextContent("Exported 5 rows as CSV.");
  });

  it("downloads a CSV with export values, leaving out columns marked as not exported", async () => {
    const user = userEvent.setup();
    let saved: Blob | undefined;
    vi.spyOn(URL, "createObjectURL").mockImplementation((blob) => {
      saved = blob as Blob;
      return "blob:invoices";
    });
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => undefined);
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => undefined);
    const exportColumns = [
      column.accessor("id", { header: "Invoice" }),
      column.accessor("amount", {
        header: "Amount",
        meta: { exportValue: (row: Invoice) => (row.amount / 100).toFixed(2) },
      }),
      column.accessor("status", { header: "Status", meta: { export: false } }),
      column.display({ id: "actions", header: "Actions", cell: () => <button>Open</button> }),
    ];
    renderTable({
      columns: exportColumns,
      selectable: true,
      exportOptions: { filename: "invoices", formats: ["csv"] },
    });
    await user.click(screen.getByRole("checkbox", { name: "Select INV-1001" }));
    await user.click(screen.getByRole("button", { name: "Export" }));
    await user.click(screen.getByRole("menuitem", { name: "Selected rows (1)" }));

    await waitFor(() => expect(click).toHaveBeenCalled());
    const bytes = new Uint8Array(await saved!.arrayBuffer());
    // A byte order mark first, so spreadsheet applications read the file as UTF-8.
    expect([...bytes.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
    expect(new TextDecoder().decode(bytes)).toBe(
      `Invoice,Amount\r\nINV-1001,${(invoices[0]!.amount / 100).toFixed(2)}`,
    );
  });
});

describe("DataTable server mode", () => {
  function ServerTable({
    onQuery,
    rowCount = 48,
    ...props
  }: Partial<DataTableProps<Invoice>> & {
    onQuery: (query: DataTableQuery) => void;
    rowCount?: number;
  }) {
    const [page, setPage] = useState(invoices.slice(0, 10));
    return (
      <DataTable
        caption="Invoices"
        columns={columns}
        data={page}
        getRowId={(row) => row.id}
        getRowLabel={(row) => row.id}
        server={{
          rowCount,
          searchDelay: 20,
          onQueryChange: (query) => {
            onQuery(query);
            const start = (query.pageIndex * query.pageSize) % 20;
            setPage(invoices.slice(start, start + query.pageSize));
          },
        }}
        {...props}
      />
    );
  }

  it("asks for each page, sort and search, and starts over on page one", async () => {
    const user = userEvent.setup();
    const onQuery = vi.fn<(query: DataTableQuery) => void>();
    render(<ServerTable onQuery={onQuery} searchable />);
    expect(onQuery).toHaveBeenLastCalledWith({
      pageIndex: 0,
      pageSize: 10,
      sorting: [],
      globalFilter: "",
      columnFilters: [],
    });
    expect(screen.getByText("Page 1 of 5")).toBeInTheDocument();
    expect(screen.getByText("48 results")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Next page" }));
    expect(onQuery).toHaveBeenLastCalledWith(expect.objectContaining({ pageIndex: 1 }));
    expect(screen.getByText("Page 2 of 5")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Amount" }));
    expect(onQuery).toHaveBeenLastCalledWith(
      // Numbers sort largest first, as in client tables.
      expect.objectContaining({ pageIndex: 0, sorting: [{ id: "amount", desc: true }] }),
    );

    const calls = onQuery.mock.calls.length;
    await user.type(screen.getByRole("searchbox", { name: "Search" }), "bole");
    await waitFor(() =>
      expect(onQuery).toHaveBeenLastCalledWith(expect.objectContaining({ globalFilter: "bole" })),
    );
    // One request after typing pauses, not one per letter.
    expect(onQuery.mock.calls.length).toBe(calls + 1);
  });

  it("shows facet counts from the server and filters through the query", async () => {
    const user = userEvent.setup();
    const onQuery = vi.fn<(query: DataTableQuery) => void>();
    render(
      <ServerTable
        onQuery={onQuery}
        facets={[
          {
            columnId: "status",
            title: "Status",
            options: [
              { label: "Paid", value: "paid", count: 30 },
              { label: "Overdue", value: "overdue", count: 18 },
            ],
          },
        ]}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Status", expanded: false }));
    const overdue = screen.getByRole("menuitemcheckbox", { name: /Overdue/ });
    expect(overdue).toHaveTextContent("18");
    await user.click(overdue);
    expect(onQuery).toHaveBeenLastCalledWith(
      expect.objectContaining({ columnFilters: [{ id: "status", value: ["overdue"] }] }),
    );
  });

  it("keeps the rows visible and dimmed while the next page loads", () => {
    render(<ServerTable onQuery={vi.fn()} loading />);
    expect(screen.getByRole("table")).toHaveAttribute("aria-busy", "true");
    expect(bodyRows()[0]).toHaveTextContent("INV-1001");
  });
});

describe("DataTable layout and states", () => {
  it("reorders columns from a dialog and keeps focus on the moved column", async () => {
    const user = userEvent.setup();
    renderTable({ columnOrdering: true });
    await user.click(screen.getByRole("button", { name: "Columns" }));
    await user.click(screen.getByRole("menuitem", { name: "Reorder columns…" }));
    const dialog = screen.getByRole("dialog", { name: "Columns" });
    expect(within(dialog).getByRole("button", { name: "Reset columns" })).toBeDisabled();

    await user.click(within(dialog).getByRole("button", { name: "Move Amount up" }));
    expect(within(dialog).getByRole("button", { name: "Move Amount up" })).toHaveFocus();
    expect(within(dialog).getByRole("status")).toHaveTextContent(
      "Amount moved to position 3 of 4.",
    );
    await user.click(within(dialog).getByRole("checkbox", { name: "Customer" }));
    expect(
      screen.getAllByRole("columnheader", { hidden: true }).map((th) => th.textContent),
    ).toEqual(["Invoice", "Amount", "Status"]);

    await user.click(within(dialog).getByRole("button", { name: "Reset columns" }));
    await user.click(within(dialog).getByRole("button", { name: "Done" }));
    expect(screen.getAllByRole("columnheader").map((th) => th.textContent)).toEqual([
      "Invoice",
      "Customer",
      "Status",
      "Amount",
    ]);
  });

  it("changes row density from the columns menu", async () => {
    const user = userEvent.setup();
    renderTable({ densityControl: true });
    expect(within(bodyRows()[0]!).getAllByRole("cell")[0]).toHaveClass("h-12");
    await user.click(screen.getByRole("button", { name: "Columns" }));
    await user.click(screen.getByRole("menuitemradio", { name: "Compact" }));
    await user.keyboard("{Escape}");
    expect(within(bodyRows()[0]!).getAllByRole("cell")[0]).toHaveClass("h-9");
  });

  it("shows a load error with a retry button", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    renderTable({ error: true, onRetry });
    expect(screen.getByRole("alert")).toHaveTextContent("The rows couldn't be loaded.");
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("opens a row on click, but not when a control inside it is used", async () => {
    const user = userEvent.setup();
    const onRowClick = vi.fn<(row: Invoice) => void>();
    renderTable({ onRowClick, selectable: true });
    await user.click(screen.getByText("INV-1003"));
    expect(onRowClick).toHaveBeenCalledWith(invoices[2]);
    await user.click(screen.getByRole("checkbox", { name: "Select INV-1004" }));
    expect(onRowClick).toHaveBeenCalledTimes(1);
  });

  it("keeps the header row in view when the height is limited", () => {
    renderTable({ maxHeight: "20rem" });
    expect(screen.getByRole("region", { name: "Invoices" }).style.maxHeight).toBe("20rem");
    expect(screen.getAllByRole("columnheader")[0]).toHaveClass("sticky");
  });
});

describe("DataTable grid view", () => {
  function card(row: Invoice, { checkbox }: { checkbox: ReactNode }) {
    return (
      <article aria-label={row.id}>
        {checkbox}
        <h3>{row.id}</h3>
        <p>{row.customer}</p>
      </article>
    );
  }

  it("switches between rows and cards, keeping the page and search", async () => {
    const user = userEvent.setup();
    const onViewChange = vi.fn();
    renderTable({ renderCard: card, searchable: true, onViewChange });
    const view = screen.getByRole("group", { name: "View" });
    expect(within(view).getByRole("button", { name: "Table" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await user.type(screen.getByRole("searchbox", { name: "Search" }), "Abay");
    await waitFor(() => expect(bodyRows()).toHaveLength(5));
    await user.click(within(view).getByRole("button", { name: "Grid" }));
    expect(onViewChange).toHaveBeenCalledWith("grid");
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
    const list = screen.getByRole("list", { name: "Invoices" });
    expect(within(list).getAllByRole("article")).toHaveLength(5);
    expect(within(list).getAllByRole("article")[0]).toHaveTextContent("Abay Textiles");
    // Cards have no columns to hide.
    expect(screen.queryByRole("button", { name: "Columns" })).not.toBeInTheDocument();
  });

  it("sorts from a menu and announces the order", async () => {
    const user = userEvent.setup();
    renderTable({ renderCard: card, defaultView: "grid" });
    await user.click(screen.getByRole("button", { name: "Sort" }));
    await user.click(screen.getByRole("menuitemradio", { name: "Amount, descending" }));

    const amounts = invoices.map((invoice) => invoice.amount).sort((a, b) => b - a);
    const top = invoices.find((invoice) => invoice.amount === amounts[0])!;
    const list = screen.getByRole("list", { name: "Invoices" });
    expect(within(list).getAllByRole("article")[0]).toHaveAccessibleName(top.id);
    expect(screen.getByRole("button", { name: "Sort: Amount, descending" })).toBeInTheDocument();
    expect(screen.getByText("Sorted by Amount, descending")).toBeInTheDocument();
  });

  it("selects cards with their checkboxes and the select-all box", async () => {
    const user = userEvent.setup();
    const bulk = vi.fn();
    renderTable({
      renderCard: card,
      defaultView: "grid",
      selectable: true,
      bulkActions: (rows) => (
        <Button onClick={() => bulk(rows.map((row) => row.id))}>Remind</Button>
      ),
    });
    await user.click(screen.getByRole("checkbox", { name: "Select INV-1002" }));
    await user.click(screen.getByRole("button", { name: "Remind" }));
    expect(bulk).toHaveBeenCalledWith(["INV-1002"]);

    await user.click(screen.getByRole("checkbox", { name: "Select all on this page" }));
    expect(screen.getAllByText("10 of 25 selected")[0]).toBeInTheDocument();
  });
});
