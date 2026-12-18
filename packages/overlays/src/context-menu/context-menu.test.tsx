import { SoundProvider } from "@tibeb-ui/sound";
import { fireEvent, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "./context-menu.js";

function InvoiceRow({ onAction }: { onAction: (action: string) => void }) {
  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <button type="button" data-testid="row">
          INV-1042 · Selam Coffee Export · ETB 48,250.00
        </button>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuLabel>INV-1042</ContextMenuLabel>
        <ContextMenuItem onSelect={() => onAction("open")}>Open invoice</ContextMenuItem>
        <ContextMenuItem onSelect={() => onAction("copy")}>Copy payment link</ContextMenuItem>
        <ContextMenuSub>
          <ContextMenuSubTrigger>Mark as</ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuItem onSelect={() => onAction("paid")}>Paid</ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>
        <ContextMenuCheckboxItem checked onCheckedChange={() => onAction("pin")}>
          Pinned
        </ContextMenuCheckboxItem>
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive" onSelect={() => onAction("void")}>
          Void invoice
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}

describe("ContextMenu", () => {
  it("opens on right click and runs an item", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    render(<InvoiceRow onAction={onAction} />);
    await user.pointer({ keys: "[MouseRight]", target: screen.getByTestId("row") });
    const menu = screen.getByRole("menu");
    expect(menu).toHaveTextContent("INV-1042");
    expect(screen.getByRole("menuitem", { name: "Void invoice" })).toHaveAttribute(
      "data-variant",
      "destructive",
    );
    await user.click(screen.getByRole("menuitem", { name: "Copy payment link" }));
    expect(onAction).toHaveBeenCalledWith("copy");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("opens from the keyboard context menu event and moves with arrow keys", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    render(<InvoiceRow onAction={onAction} />);
    const row = screen.getByTestId("row");
    row.focus();
    // Browsers fire contextmenu for the Menu key and Shift+F10.
    fireEvent.contextMenu(row);
    expect(screen.getByRole("menu")).toBeInTheDocument();
    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}{ArrowRight}");
    expect(screen.getByRole("menuitem", { name: "Paid" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onAction).toHaveBeenCalledWith("paid");
  });

  it("plays select and toggle sounds", async () => {
    const user = userEvent.setup();
    const engine = { play: vi.fn(), setVolume: vi.fn(), setSounds: vi.fn(), supported: true };
    render(
      <SoundProvider engine={engine} storageKey={null}>
        <InvoiceRow onAction={() => {}} />
      </SoundProvider>,
    );
    fireEvent.contextMenu(screen.getByTestId("row"));
    await user.click(screen.getByRole("menuitemcheckbox", { name: "Pinned" }));
    expect(engine.play).toHaveBeenLastCalledWith("toggleOff");
  });
});
