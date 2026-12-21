import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { SoundProvider, type SoundEngine } from "@tibeb-ui/sound";
import { useState, type ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "./menubar.js";

function Editor({
  onAction = () => {},
  dir,
}: {
  onAction?: (action: string) => void;
  dir?: "ltr" | "rtl";
}) {
  const [ruler, setRuler] = useState(true);
  const [profile, setProfile] = useState("hanna");
  return (
    <Menubar aria-label="Document" dir={dir} className="w-full">
      <MenubarMenu>
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent>
          <MenubarItem onSelect={() => onAction("new")}>
            New document <MenubarShortcut aria-hidden="true">⌘N</MenubarShortcut>
          </MenubarItem>
          <MenubarSub>
            <MenubarSubTrigger>Share</MenubarSubTrigger>
            <MenubarSubContent>
              <MenubarItem onSelect={() => onAction("copy-link")}>Copy link</MenubarItem>
            </MenubarSubContent>
          </MenubarSub>
          <MenubarSeparator />
          <MenubarItem variant="destructive" onSelect={() => onAction("trash")}>
            Move to trash
          </MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>View</MenubarTrigger>
        <MenubarContent>
          <MenubarCheckboxItem checked={ruler} onCheckedChange={setRuler}>
            Show ruler
          </MenubarCheckboxItem>
          <MenubarSeparator />
          <MenubarLabel inset>Profiles</MenubarLabel>
          <MenubarRadioGroup value={profile} onValueChange={setProfile}>
            <MenubarRadioItem value="hanna">Hanna Tesfaye</MenubarRadioItem>
            <MenubarRadioItem value="dawit">Dawit Alemu</MenubarRadioItem>
          </MenubarRadioGroup>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  );
}

function withSounds(ui: ReactNode) {
  const engine = {
    play: vi.fn(),
    setVolume: vi.fn(),
    setSounds: vi.fn(),
    supported: true,
  } satisfies SoundEngine;
  render(
    <SoundProvider engine={engine} storageKey={null}>
      {ui}
    </SoundProvider>,
  );
  return () => engine.play.mock.calls.map(([name]) => name);
}

describe("Menubar", () => {
  it("is a named menubar whose triggers open menus with a click; an item runs and closes it", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    render(<Editor onAction={onAction} />);
    expect(screen.getByRole("menubar", { name: "Document" })).toHaveAttribute(
      "data-slot",
      "menubar",
    );
    const file = screen.getByRole("menuitem", { name: "File" });
    expect(file).toHaveAttribute("aria-haspopup", "menu");
    expect(file).toHaveAttribute("aria-expanded", "false");

    await user.click(file);
    expect(screen.getByRole("menu")).toHaveAttribute("data-slot", "menubar-content");
    expect(file).toHaveAttribute("aria-expanded", "true");
    // The shortcut is aria-hidden, so it is not part of the name.
    await user.click(screen.getByRole("menuitem", { name: "New document" }));
    expect(onAction).toHaveBeenCalledWith("new");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("moves between menus with arrow keys and opens submenus toward the reading direction", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    render(<Editor onAction={onAction} />);
    await user.tab();
    expect(screen.getByRole("menuitem", { name: "File" })).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("menuitem", { name: "View" })).toHaveFocus();
    await user.keyboard("{ArrowLeft}{ArrowDown}");
    expect(await screen.findByRole("menuitem", { name: /New document/ })).toHaveFocus();

    await user.keyboard("{ArrowDown}{ArrowRight}");
    expect(await screen.findByRole("menuitem", { name: "Copy link" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onAction).toHaveBeenCalledWith("copy-link");
  });

  it("reverses the arrow keys in right-to-left and flips the submenu chevron", async () => {
    const user = userEvent.setup();
    render(<Editor dir="rtl" />);
    await user.tab();
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("menuitem", { name: "View" })).toHaveFocus();
    await user.keyboard("{ArrowRight}{Enter}");
    const share = await screen.findByRole("menuitem", { name: "Share" });
    expect(share.querySelector("svg")).toHaveClass("rtl:rotate-180");
  });

  it("checkbox and radio items keep their state and play toggle and select sounds", async () => {
    const user = userEvent.setup();
    const played = withSounds(<Editor />);
    const view = screen.getByRole("menuitem", { name: "View" });

    await user.click(view);
    expect(screen.getByRole("menuitemcheckbox", { name: "Show ruler" })).toBeChecked();
    await user.click(screen.getByRole("menuitemcheckbox", { name: "Show ruler" }));
    await user.click(view);
    expect(screen.getByRole("menuitemcheckbox", { name: "Show ruler" })).not.toBeChecked();
    await user.click(screen.getByRole("menuitemradio", { name: "Dawit Alemu" }));
    await user.click(view);
    expect(screen.getByRole("menuitemradio", { name: "Dawit Alemu" })).toBeChecked();
    expect(played()).toEqual(["toggleOff", "select"]);
  });

  it("merges classes and marks parts with data-slot, variant and inset", async () => {
    const user = userEvent.setup();
    render(<Editor />);
    expect(screen.getByRole("menubar")).toHaveClass("w-full", "h-control-md", "rounded-lg");
    await user.click(screen.getByRole("menuitem", { name: "File" }));
    expect(screen.getByRole("menuitem", { name: "Move to trash" })).toHaveAttribute(
      "data-variant",
      "destructive",
    );
    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("menuitem", { name: "View" }));
    expect(screen.getByText("Profiles")).toHaveAttribute("data-slot", "menubar-label");
    expect(screen.getByText("Profiles")).toHaveClass("ps-8");
  });
});
