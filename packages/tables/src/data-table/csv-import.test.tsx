import { render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CsvImportDialog, type CsvImportField } from "./csv-import.js";

interface Imported {
  name: string;
  email: string;
  spend?: number;
}

const fields: CsvImportField[] = [
  { key: "name", label: "Name", required: true, example: "Hirut Bekele" },
  {
    key: "email",
    label: "Email",
    required: true,
    aliases: ["mail"],
    validate: (value) => (/^\S+@\S+\.\S+$/.test(value) ? undefined : "Enter a valid email"),
  },
  { key: "spend", label: "Spend", aliases: ["amount", "total spend"], parse: Number },
];

const csv = [
  "Name,E-mail,Amount,Notes",
  "Hirut Bekele,hirut@example.com,1200,VIP",
  "Dawit Mengistu,not-an-email,800,",
  ",missing@example.com,50,",
  '"Tsion Alemu, PhD",tsion@example.com,4500.5,"Prefers ""Sidamo"""',
].join("\r\n");

function renderDialog(onImport = vi.fn<(records: Imported[]) => Promise<void>>()) {
  const onOpenChange = vi.fn<(open: boolean) => void>();
  render(
    <CsvImportDialog<Imported>
      open
      onOpenChange={onOpenChange}
      fields={fields}
      onImport={onImport}
      templateFilename="customers-template"
    />,
  );
  return { onImport, onOpenChange };
}

async function upload(text: string, name = "customers.csv", type = "text/csv") {
  const user = userEvent.setup({ applyAccept: false });
  await user.upload(
    screen.getByLabelText(/Drop a CSV file here/),
    new File([text], name, { type }),
  );
  return user;
}

describe("CsvImportDialog", () => {
  it("matches columns by heading, reviews problems and imports the valid rows", async () => {
    const { onImport, onOpenChange } = renderDialog(vi.fn().mockResolvedValue(undefined));
    const dialog = screen.getByRole("dialog", { name: "Import from CSV" });
    expect(within(dialog).getByText("Step 1 of 3: Upload")).toBeInTheDocument();

    const user = await upload(csv);
    expect(await screen.findByText("customers.csv")).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Name" })).toHaveTextContent("Name");
    expect(screen.getByRole("combobox", { name: "Email" })).toHaveTextContent("E-mail");
    expect(screen.getByRole("combobox", { name: "Spend" })).toHaveTextContent("Amount");

    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getByText("2 rows are ready to import")).toBeInTheDocument();
    expect(screen.getByText("2 rows need attention and will be skipped")).toBeInTheDocument();
    expect(screen.getByText("Line 3, Email: Enter a valid email")).toBeInTheDocument();
    expect(screen.getByText("Line 4, Name: Name is required")).toBeInTheDocument();
    const preview = screen.getByRole("region", { name: /Review/ });
    expect(within(preview).getAllByRole("row")).toHaveLength(3);

    await user.click(screen.getByRole("button", { name: "Import 2 rows" }));
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
    expect(onImport).toHaveBeenCalledWith([
      { name: "Hirut Bekele", email: "hirut@example.com", spend: 1200 },
      { name: "Tsion Alemu, PhD", email: "tsion@example.com", spend: 4500.5 },
    ]);
  });

  it("needs every required field matched before continuing", async () => {
    renderDialog();
    const user = await upload("Customer,Mail\nHirut,hirut@example.com");
    const next = await screen.findByRole("button", { name: "Continue" });
    expect(next).toBeDisabled();
    expect(screen.getByText("Match a column to Name to continue.")).toBeInTheDocument();

    await user.click(screen.getByRole("combobox", { name: "Name" }));
    await user.click(screen.getByRole("option", { name: "Customer" }));
    expect(next).toBeEnabled();
  });

  it("explains files it cannot use", async () => {
    renderDialog();
    await upload("%PDF-1.7", "statement.pdf", "application/pdf");
    expect(await screen.findByRole("alert")).toHaveTextContent("That file isn't a CSV.");
    await upload("Name,Email\n");
    expect(await screen.findByRole("alert")).toHaveTextContent("headings but no rows");
  });

  it("keeps the dialog open and shows why when the import fails", async () => {
    const { onOpenChange } = renderDialog(vi.fn().mockRejectedValue(new Error("")));
    const user = await upload("Name,Email\nHirut,hirut@example.com");
    await user.click(await screen.findByRole("button", { name: "Continue" }));
    await user.click(screen.getByRole("button", { name: "Import 1 row" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("The import failed.");
    expect(onOpenChange).not.toHaveBeenCalled();
  });
});
