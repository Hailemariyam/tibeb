import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { SoundProvider, type SoundEngine } from "@tibeb-ui/sound";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../button/button.js";
import { Checkbox } from "../checkbox/checkbox.js";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "../dialog/dialog.js";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../dropdown-menu/dropdown-menu.js";
import { RadioGroup, RadioGroupItem } from "../radio-group/radio-group.js";
import { Switch } from "../switch/switch.js";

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

describe("component sounds", () => {
  it("are silent without a SoundProvider", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("buttons tap, except submit buttons, overlay triggers, and sound={false}", async () => {
    const { user, played } = setup(
      <form onSubmit={(event) => event.preventDefault()}>
        <Button>Save draft</Button>
        <Button type="submit">Send invoice</Button>
        <Button sound={false}>Quiet</Button>
        <Button sound="success">Approve</Button>
        <Button disabled>Disabled</Button>
      </form>,
    );
    await user.click(screen.getByRole("button", { name: "Save draft" }));
    await user.click(screen.getByRole("button", { name: "Send invoice" }));
    await user.click(screen.getByRole("button", { name: "Quiet" }));
    await user.click(screen.getByRole("button", { name: "Approve" }));
    await user.click(screen.getByRole("button", { name: "Disabled" }));
    expect(played()).toEqual(["tap", "success"]);
  });

  it("switches and checkboxes tick up when turned on and down when turned off", async () => {
    const { user, played } = setup(
      <>
        <Switch aria-label="Email receipts" />
        <Checkbox aria-label="Include VAT" defaultChecked />
      </>,
    );
    await user.click(screen.getByRole("switch", { name: "Email receipts" }));
    await user.click(screen.getByRole("switch", { name: "Email receipts" }));
    await user.click(screen.getByRole("checkbox", { name: "Include VAT" }));
    expect(played()).toEqual(["toggleOn", "toggleOff", "toggleOff"]);
  });

  it("radio groups play a select tick and still call onValueChange", async () => {
    const onValueChange = vi.fn();
    const { user, played } = setup(
      <RadioGroup aria-label="Delivery" onValueChange={onValueChange}>
        <RadioGroupItem value="standard" aria-label="Standard" />
        <RadioGroupItem value="express" aria-label="Express" />
      </RadioGroup>,
    );
    await user.click(screen.getByRole("radio", { name: "Express" }));
    expect(played()).toEqual(["select"]);
    expect(onValueChange).toHaveBeenCalledWith("express");
  });

  it("dialogs play open and close, not a tap from their trigger", async () => {
    const { user, played } = setup(
      <Dialog>
        <DialogTrigger asChild>
          <Button>Edit customer</Button>
        </DialogTrigger>
        <DialogContent aria-describedby={undefined}>
          <DialogTitle>Edit customer</DialogTitle>
        </DialogContent>
      </Dialog>,
    );
    await user.click(screen.getByRole("button", { name: "Edit customer" }));
    expect(played()).toEqual(["open"]);
    await user.keyboard("{Escape}");
    expect(played()).toEqual(["open", "close"]);
  });

  it("menu items play a select tick", async () => {
    const onSelect = vi.fn();
    const { user, played } = setup(
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button>Actions</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onSelect={onSelect}>Duplicate</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    await user.click(screen.getByRole("button", { name: "Actions" }));
    await user.click(screen.getByRole("menuitem", { name: "Duplicate" }));
    expect(onSelect).toHaveBeenCalledOnce();
    expect(played()).toEqual(["select"]);
  });
});
