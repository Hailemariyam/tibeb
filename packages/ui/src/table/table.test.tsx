import { act, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "./table.js";

function Invoices(props: { caption?: boolean; label?: string }) {
  return (
    <Table aria-label={props.label} className="min-w-96" containerClassName="border">
      {props.caption === false ? null : <TableCaption>Recent invoices</TableCaption>}
      <TableHeader>
        <TableRow>
          <TableHead>Customer</TableHead>
          <TableHead numeric>Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow data-state="selected">
          <TableHead>Hawassa Fresh Foods</TableHead>
          <TableCell numeric>ETB 12,400.00</TableCell>
        </TableRow>
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell>Total</TableCell>
          <TableCell numeric>ETB 12,400.00</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}

/** Sizes every element, and reports them like a real ResizeObserver does when observing starts. */
function mockOverflow(scrollWidth: number, clientWidth: number) {
  vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(scrollWidth);
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(clientWidth);
  vi.stubGlobal(
    "ResizeObserver",
    class {
      callback: () => void;
      constructor(callback: () => void) {
        this.callback = callback;
      }
      observe() {
        setTimeout(() => this.callback());
      }
      unobserve() {}
      disconnect() {}
    },
  );
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("Table", () => {
  it("renders a named table with slots, header scopes and numeric cells", () => {
    render(<Invoices />);
    const table = screen.getByRole("table", { name: "Recent invoices" });
    expect(table).toHaveAttribute("data-slot", "table");
    expect(table).toHaveClass("min-w-96", "w-full");
    expect(table.parentElement).toHaveAttribute("data-slot", "table-container");
    expect(table.parentElement).toHaveClass("border");

    const amount = screen.getByRole("columnheader", { name: "Amount" });
    expect(amount).toHaveAttribute("scope", "col");
    expect(amount).toHaveClass("text-end", "tabular-nums");
    const rowHeader = screen.getByRole("rowheader", { name: "Hawassa Fresh Foods" });
    expect(rowHeader).toHaveAttribute("scope", "row");
    expect(rowHeader.closest("tr")).toHaveAttribute("data-state", "selected");
    expect(within(table).getAllByRole("cell", { name: "ETB 12,400.00" })[0]).toHaveAttribute(
      "data-slot",
      "table-cell",
    );
  });

  it("keeps the container out of the tab order while the table fits", async () => {
    const user = userEvent.setup();
    mockOverflow(300, 300);
    render(<Invoices />);
    // Let the container measure itself.
    await act(() => new Promise((resolve) => setTimeout(resolve, 20)));
    const container = screen.getByRole("table").parentElement as HTMLElement;
    expect(container).not.toHaveAttribute("tabindex");
    expect(container).not.toHaveAttribute("role");
    expect(container).not.toHaveAttribute("data-overflowing");
    await user.tab();
    expect(document.body).toHaveFocus();
  });

  it("makes an overflowing container a focusable region named by the caption", async () => {
    const user = userEvent.setup();
    mockOverflow(640, 320);
    render(<Invoices />);
    const region = await screen.findByRole("region", { name: "Recent invoices" });
    expect(region).toHaveAttribute("data-slot", "table-container");
    expect(region).toHaveAttribute("data-overflowing");
    await user.tab();
    expect(region).toHaveFocus();
  });

  it("names an overflowing container from aria-label when there is no caption", async () => {
    mockOverflow(640, 320);
    render(<Invoices caption={false} label="Branch revenue" />);
    expect(await screen.findByRole("region", { name: "Branch revenue" })).toHaveAttribute(
      "tabindex",
      "0",
    );
    expect(screen.getByRole("table", { name: "Branch revenue" })).toBeInTheDocument();
  });
});
