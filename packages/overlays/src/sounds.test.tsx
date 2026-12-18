import { act, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { SoundProvider, type SoundEngine } from "@tibeb-ui/sound";
import { Button } from "@tibeb-ui/ui";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Command, CommandInput, CommandItem, CommandList } from "./command/command.js";
import { ConfirmDialog } from "./confirm-dialog/confirm-dialog.js";
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from "./drawer/drawer.js";

function setup(ui: ReactNode) {
  const engine = {
    play: vi.fn(),
    setVolume: vi.fn(),
    setSounds: vi.fn(),
    supported: true,
  } satisfies SoundEngine;
  render(<SoundProvider engine={engine}>{ui}</SoundProvider>);
  return { user: userEvent.setup(), played: () => engine.play.mock.calls.map(([name]) => name) };
}

afterEach(() => window.localStorage.clear());

describe("overlay sounds", () => {
  it("drawers play open and close", async () => {
    const { user, played } = setup(
      <Drawer>
        <DrawerTrigger asChild>
          <Button>Filters</Button>
        </DrawerTrigger>
        <DrawerContent aria-describedby={undefined}>
          <DrawerTitle>Filter shipments</DrawerTitle>
        </DrawerContent>
      </Drawer>,
    );
    await user.click(screen.getByRole("button", { name: "Filters" }));
    await user.keyboard("{Escape}");
    expect(played()).toEqual(["open", "close"]);
  });

  it("confirm dialogs ask for attention, then sound the outcome", async () => {
    let reject!: (reason: unknown) => void;
    const onConfirm = vi
      .fn()
      .mockImplementationOnce(() => new Promise((_, rej) => (reject = rej)))
      .mockImplementationOnce(() => undefined);
    const { user, played } = setup(
      <ConfirmDialog
        trigger={<Button variant="destructive">Delete invoice</Button>}
        title="Delete invoice INV-1042?"
        confirmLabel="Delete"
        tone="destructive"
        onConfirm={onConfirm}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Delete invoice" }));
    expect(played()).toEqual(["attention"]);

    await user.click(screen.getByRole("button", { name: "Delete" }));
    await act(async () => reject(new Error("Payment in progress")));
    expect(played()).toEqual(["attention", "error"]);

    await user.click(screen.getByRole("button", { name: "Delete" }));
    expect(played()).toEqual(["attention", "error", "destructive", "close"]);
  });

  it("command items play a select tick", async () => {
    const onSelect = vi.fn();
    const { user, played } = setup(
      <Command>
        <CommandInput />
        <CommandList>
          <CommandItem onSelect={onSelect}>Invoices</CommandItem>
        </CommandList>
      </Command>,
    );
    await user.click(screen.getByRole("option", { name: "Invoices" }));
    expect(onSelect).toHaveBeenCalledWith("Invoices");
    expect(played()).toEqual(["select"]);
  });
});
