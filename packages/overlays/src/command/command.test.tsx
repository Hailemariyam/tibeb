import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "./command.js";

function Items({ onSelect }: { onSelect: (value: string) => void }) {
  return (
    <>
      <CommandInput placeholder="Search pages and actions…" />
      <CommandList>
        <CommandEmpty>No pages or actions match.</CommandEmpty>
        <CommandGroup heading="Pages">
          <CommandItem onSelect={onSelect}>Invoices</CommandItem>
          <CommandItem onSelect={onSelect} keywords={["ደንበኞች", "clients"]}>
            Customers
          </CommandItem>
          <CommandItem onSelect={onSelect} disabled>
            Payroll
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Actions">
          <CommandItem onSelect={onSelect}>
            New invoice <CommandShortcut aria-hidden="true">⌘N</CommandShortcut>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </>
  );
}

describe("Command", () => {
  it("draws separators without a role inside the listbox and hides them while searching", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Command>
        <Items onSelect={() => {}} />
      </Command>,
    );
    expect(screen.queryByRole("separator")).not.toBeInTheDocument();
    expect(container.querySelector("[data-slot=command-separator]")).toHaveAttribute(
      "role",
      "none",
    );
    await user.type(screen.getByRole("combobox"), "inv");
    expect(container.querySelector("[data-slot=command-separator]")).toBeNull();
  });

  it("names the search field and filters items as you type", async () => {
    const user = userEvent.setup();
    render(
      <Command>
        <Items onSelect={() => {}} />
      </Command>,
    );
    const input = screen.getByRole("combobox", { name: "Search" });
    expect(screen.getAllByRole("option")).toHaveLength(4);

    await user.type(input, "invoice");
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual([
      "Invoices",
      "New invoice ⌘N",
    ]);

    await user.clear(input);
    await user.type(input, "ደንበኞች");
    expect(screen.getByRole("option", { name: "Customers" })).toBeInTheDocument();

    await user.clear(input);
    await user.type(input, "zzzz");
    expect(screen.queryAllByRole("option")).toHaveLength(0);
    expect(screen.getByText("No pages or actions match.")).toBeInTheDocument();
  });

  it("runs the highlighted item with Enter and skips disabled items", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <Command label="Search the workspace">
        <Items onSelect={onSelect} />
      </Command>,
    );
    const input = screen.getByRole("combobox", { name: "Search the workspace" });
    await user.click(input);

    // Invoices → Customers → (Payroll is disabled) → New invoice
    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(screen.getByRole("option", { name: /New invoice/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await user.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledWith("New invoice ⌘N");
  });
});

describe("CommandDialog", () => {
  it("toggles with its shortcut and focuses the search field", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <>
        <button type="button">Elsewhere</button>
        <CommandDialog shortcut="mod+k">
          <Items onSelect={onSelect} />
        </CommandDialog>
      </>,
    );
    const elsewhere = screen.getByRole("button", { name: "Elsewhere" });
    elsewhere.focus();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await user.keyboard("{Control>}k{/Control}");
    expect(screen.getByRole("dialog", { name: "Command palette" })).toHaveAccessibleDescription(
      "Search for a page or action",
    );
    expect(screen.getByRole("combobox")).toHaveFocus();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(elsewhere).toHaveFocus();
  });

  it("lets onCloseAutoFocus place focus instead", async () => {
    const user = userEvent.setup();
    render(
      <>
        <button type="button">Opener</button>
        <h1 tabIndex={-1}>Invoices</h1>
        <CommandDialog
          shortcut="mod+k"
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            screen.getByRole("heading", { name: "Invoices" }).focus();
          }}
        >
          <Items onSelect={() => {}} />
        </CommandDialog>
      </>,
    );
    screen.getByRole("button", { name: "Opener" }).focus();
    await user.keyboard("{Control>}k{/Control}");
    await user.keyboard("{Escape}");
    expect(screen.getByRole("heading", { name: "Invoices" })).toHaveFocus();
  });

  it("can be controlled", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <CommandDialog open onOpenChange={onOpenChange} title="ትዕዛዞች">
        <Items onSelect={() => {}} />
      </CommandDialog>,
    );
    expect(screen.getByRole("dialog", { name: "ትዕዛዞች" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
});
