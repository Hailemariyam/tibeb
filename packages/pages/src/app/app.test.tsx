import { FormField } from "@tibeb-ui/forms";
import { createColumnHelper } from "@tibeb-ui/tables";
import { Input } from "@tibeb-ui/ui";
import { render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { CrudPage, type CrudPageProps } from "./crud-page.js";
import { DetailPage, DetailPanel } from "./detail-page.js";
import { ActivityFeed, AttachmentList, RelatedList, type Attachment } from "./record-sections.js";

interface Customer {
  id: string;
  name: string;
  city: string;
}

const column = createColumnHelper<Customer>();
const columns = [
  column.accessor("name", { header: "Name" }),
  column.accessor("city", { header: "City" }),
];

const schema = z.object({
  name: z.string().min(2, "Enter the customer's name"),
  city: z.string(),
});

const starting: Customer[] = [
  { id: "c1", name: "Selam Coffee", city: "Addis Ababa" },
  { id: "c2", name: "Abay Textiles", city: "Bahir Dar" },
  { id: "c3", name: "Tana Freight", city: "Gondar" },
];

function Customers(props: Partial<CrudPageProps<Customer, typeof schema>> & { rows?: Customer[] }) {
  const [rows, setRows] = useState(props.rows ?? starting);
  return (
    <CrudPage
      title="Customers"
      resource={{ singular: "customer", plural: "customers" }}
      columns={columns}
      data={rows}
      getRowId={(row) => row.id}
      getRowLabel={(row) => row.name}
      form={{
        schema,
        defaultValues: { name: "", city: "" },
        toValues: (row) => ({ name: row.name, city: row.city }),
        fields: ({ form }) => (
          <>
            <FormField
              control={form.control}
              name="name"
              label="Name"
              required
              render={({ field }) => <Input {...field} />}
            />
            <FormField
              control={form.control}
              name="city"
              label="City"
              render={({ field }) => <Input {...field} />}
            />
          </>
        ),
      }}
      onCreate={(values) => {
        const created = { id: `c${rows.length + 1}`, ...values };
        setRows((current) => [...current, created]);
        return created;
      }}
      onUpdate={(row, values) =>
        setRows((current) =>
          current.map((item) => (item.id === row.id ? { ...item, ...values } : item)),
        )
      }
      onDelete={(removed) =>
        setRows((current) => current.filter((item) => !removed.some((row) => row.id === item.id)))
      }
      {...props}
    />
  );
}

describe("CrudPage", () => {
  it("creates a record in a drawer and returns focus to the create button", async () => {
    const user = userEvent.setup();
    render(<Customers />);
    expect(screen.getByRole("heading", { level: 1, name: "Customers" })).toBeInTheDocument();
    const create = screen.getByRole("button", { name: "New customer" });
    await user.click(create);

    const drawer = screen.getByRole("dialog", { name: "New customer" });
    await user.click(within(drawer).getByRole("button", { name: "Create customer" }));
    expect(await within(drawer).findAllByText("Enter the customer's name")).not.toHaveLength(0);

    await user.type(within(drawer).getByRole("textbox", { name: /Name/ }), "Lalibela Tours");
    await user.type(within(drawer).getByRole("textbox", { name: "City" }), "Lalibela");
    await user.click(within(drawer).getByRole("button", { name: "Create customer" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(screen.getByRole("cell", { name: "Lalibela Tours" })).toBeInTheDocument();
    await waitFor(() => expect(create).toHaveFocus());
  });

  it("edits a record from its row menu", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    render(<Customers onUpdate={onUpdate} />);
    await user.click(screen.getByRole("button", { name: "Actions for Abay Textiles" }));
    await user.click(screen.getByRole("menuitem", { name: "Edit" }));

    const drawer = screen.getByRole("dialog", { name: "Edit Abay Textiles" });
    const city = within(drawer).getByRole("textbox", { name: "City" });
    expect(city).toHaveValue("Bahir Dar");
    await user.clear(city);
    await user.type(city, "Hawassa");
    await user.click(within(drawer).getByRole("button", { name: "Save changes" }));
    await waitFor(() =>
      expect(onUpdate).toHaveBeenCalledWith(starting[1], {
        name: "Abay Textiles",
        city: "Hawassa",
      }),
    );
  });

  it("deletes after confirmation and moves focus to the list", async () => {
    const user = userEvent.setup();
    render(<Customers />);
    await user.click(screen.getByRole("button", { name: "Actions for Tana Freight" }));
    await user.click(screen.getByRole("menuitem", { name: "Delete" }));

    const dialog = screen.getByRole("alertdialog", { name: "Delete Tana Freight?" });
    await user.click(within(dialog).getByRole("button", { name: "Delete customer" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
    expect(screen.queryByRole("cell", { name: "Tana Freight" })).not.toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("region", { name: "Customers" })).toHaveFocus());
  });

  it("keeps the dialog open with the message when deleting fails", async () => {
    const user = userEvent.setup();
    render(
      <Customers onDelete={() => Promise.reject(new Error("Selam Coffee has unpaid invoices."))} />,
    );
    await user.click(screen.getByRole("checkbox", { name: "Select Selam Coffee" }));
    await user.click(screen.getByRole("button", { name: "Delete" }));
    const dialog = screen.getByRole("alertdialog", { name: "Delete Selam Coffee?" });
    await user.click(within(dialog).getByRole("button", { name: "Delete customer" }));
    expect(await within(dialog).findByRole("alert")).toHaveTextContent(
      "Selam Coffee has unpaid invoices.",
    );
  });

  it("shows an empty state with the create action when there are no records", async () => {
    const user = userEvent.setup();
    render(<Customers rows={[]} />);
    expect(screen.getByRole("heading", { name: "No customers yet" })).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
    // Only the empty state offers it, not the header as well.
    await user.click(screen.getByRole("button", { name: "New customer" }));
    expect(screen.getByRole("dialog", { name: "New customer" })).toBeInTheDocument();
  });
});

describe("DetailPage", () => {
  it("shows the summary, switches tabs and deletes after confirmation", async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    render(
      <DetailPage
        title="Selam Coffee"
        resource="customer"
        breadcrumbs={[{ label: "Customers", href: "/customers" }, { label: "Selam Coffee" }]}
        summary={[
          { label: "Balance", value: "ETB 12,400" },
          { label: "Tax ID", value: null },
        ]}
        tabs={[
          { id: "overview", label: "Overview", content: <p>Overview content</p> },
          { id: "invoices", label: "Invoices", count: 2, content: <p>Invoice list</p> },
        ]}
        aside={
          <DetailPanel
            title="Contact"
            fields={[{ label: "Email", value: "hello@selam.example" }]}
          />
        }
        onDelete={onDelete}
      />,
    );
    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toHaveTextContent("Customers");
    const summary = screen.getByText("Balance").closest("dl")!;
    expect(summary).toHaveTextContent("ETB 12,400");
    expect(summary).toHaveTextContent("Not set");

    await user.click(screen.getByRole("tab", { name: /Invoices/ }));
    expect(screen.getByText("Invoice list")).toBeVisible();
    expect(screen.getByRole("region", { name: "Contact" })).toHaveTextContent(
      "hello@selam.example",
    );

    await user.click(screen.getByRole("button", { name: "More actions" }));
    await user.click(screen.getByRole("menuitem", { name: "Delete" }));
    await user.click(
      within(screen.getByRole("alertdialog", { name: "Delete Selam Coffee?" })).getByRole(
        "button",
        { name: "Delete customer" },
      ),
    );
    expect(onDelete).toHaveBeenCalledOnce();
  });

  it("shows placeholders while loading and an error with retry", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    const { rerender } = render(<DetailPage title="Customer" loading />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading…");
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();

    rerender(<DetailPage title="Customer" error onRetry={onRetry} />);
    expect(screen.getByText("This record couldn't be loaded.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
});

describe("Record sections", () => {
  it("uploads chosen files and removes a file after confirmation", async () => {
    const user = userEvent.setup();
    const onUpload = vi.fn();
    const onRemove = vi.fn();
    const files: Attachment[] = [
      {
        id: "f1",
        name: "contract.pdf",
        size: 240_000,
        type: "application/pdf",
        uploadedAt: "2026-12-01",
      },
    ];
    render(<AttachmentList files={files} onUpload={onUpload} onRemove={onRemove} locale="en-GB" />);
    expect(screen.getByRole("list", { name: "Files" })).toHaveTextContent("1 Dec 2026");

    const input = document.querySelector<HTMLInputElement>("input[type=file]")!;
    await user.upload(input, new File(["receipt"], "receipt.png", { type: "image/png" }));
    await user.click(screen.getByRole("button", { name: "Upload file" }));
    expect(onUpload).toHaveBeenCalledOnce();
    expect(onUpload.mock.calls[0]![0][0]).toHaveProperty("name", "receipt.png");
    expect(await screen.findByText("1 file uploaded.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Upload file" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Remove contract.pdf" }));
    await user.click(screen.getByRole("button", { name: "Remove file" }));
    expect(onRemove).toHaveBeenCalledWith(files[0]);
  });

  it("lists activity and loads earlier items", async () => {
    const user = userEvent.setup();
    const onLoadMore = vi.fn();
    render(
      <ActivityFeed
        timeFormat="absolute"
        locale="en-GB"
        items={[
          {
            id: "a1",
            title: "Selam Bekele sent invoice INV-1042",
            at: new Date(2026, 11, 14, 9, 30),
            actor: { name: "Selam Bekele" },
          },
        ]}
        hasMore
        onLoadMore={onLoadMore}
      />,
    );
    expect(screen.getByRole("list", { name: "Activity" })).toHaveTextContent(
      "Selam Bekele sent invoice INV-1042",
    );
    await user.click(screen.getByRole("button", { name: "Show earlier activity" }));
    expect(onLoadMore).toHaveBeenCalledOnce();
  });

  it("links related records and shows an empty message", () => {
    const { rerender } = render(
      <RelatedList
        label="Invoices"
        items={[{ id: "i1", title: "INV-1042", href: "/invoices/1042", meta: "ETB 4,200" }]}
      />,
    );
    expect(screen.getByRole("link", { name: "INV-1042" })).toHaveAttribute(
      "href",
      "/invoices/1042",
    );
    rerender(<RelatedList label="Invoices" items={[]} empty="No invoices yet." />);
    expect(screen.getByText("No invoices yet.")).toBeInTheDocument();
  });
});
