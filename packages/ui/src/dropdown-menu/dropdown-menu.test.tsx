import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Button } from "../button/button.js";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "./dropdown-menu.js";

function Example({ onSelect }: { onSelect: (action: string) => void }) {
  const [showArchived, setShowArchived] = useState(false);
  const [sort, setSort] = useState("newest");
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">Options</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>Invoice INV-1042</DropdownMenuLabel>
        <DropdownMenuItem onSelect={() => onSelect("edit")}>
          Edit <DropdownMenuShortcut aria-hidden="true">⌘E</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem disabled onSelect={() => onSelect("send")}>
          Send reminder
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onSelect={() => onSelect("delete")}>
          Delete
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuCheckboxItem checked={showArchived} onCheckedChange={setShowArchived}>
          Show archived
        </DropdownMenuCheckboxItem>
        <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
          <DropdownMenuRadioItem value="newest">Newest first</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="oldest">Oldest first</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

async function openMenu(user: ReturnType<typeof userEvent.setup>) {
  screen.getByRole("button", { name: "Options" }).focus();
  await user.keyboard("{Enter}");
  return screen.findByRole("menu");
}

describe("DropdownMenu", () => {
  it("opens from the keyboard with focus on the first item", async () => {
    const user = userEvent.setup();
    render(<Example onSelect={vi.fn()} />);
    const trigger = screen.getByRole("button", { name: "Options" });
    expect(trigger).toHaveAttribute("aria-haspopup", "menu");

    await openMenu(user);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("menuitem", { name: "Edit" })).toHaveFocus();
  });

  it("selects items with the keyboard, skipping disabled ones, and closes", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<Example onSelect={onSelect} />);
    await openMenu(user);

    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: "Delete" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledWith("delete");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Options" })).toHaveFocus();
  });

  it("marks destructive items and exposes checkbox and radio state", async () => {
    const user = userEvent.setup();
    render(<Example onSelect={vi.fn()} />);
    await openMenu(user);

    expect(screen.getByRole("menuitem", { name: "Delete" })).toHaveAttribute(
      "data-variant",
      "destructive",
    );
    const archived = screen.getByRole("menuitemcheckbox", { name: "Show archived" });
    expect(archived).toHaveAttribute("aria-checked", "false");
    expect(screen.getByRole("menuitemradio", { name: "Newest first" })).toHaveAttribute(
      "aria-checked",
      "true",
    );

    archived.focus();
    await user.keyboard("{Enter}");
    await openMenu(user);
    expect(screen.getByRole("menuitemcheckbox", { name: "Show archived" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  it("closes with Escape", async () => {
    const user = userEvent.setup();
    render(<Example onSelect={vi.fn()} />);
    await openMenu(user);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });
});
