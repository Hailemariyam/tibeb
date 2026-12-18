import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { Button } from "@tibeb-ui/ui";
import { describe, expect, it } from "vitest";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  type DrawerContentProps,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "./drawer.js";

function Example(props: Pick<DrawerContentProps, "side" | "size" | "closeLabel">) {
  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button>Filters</Button>
      </DrawerTrigger>
      <DrawerContent {...props}>
        <DrawerHeader>
          <DrawerTitle>Filter shipments</DrawerTitle>
          <DrawerDescription>Narrow the list by route and status.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <label>
            Origin <input defaultValue="Addis Ababa" />
          </label>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose asChild>
            <Button variant="outline">Cancel</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

describe("Drawer", () => {
  it("opens a named, described modal panel and restores focus when closed", async () => {
    const user = userEvent.setup();
    render(<Example />);
    const trigger = screen.getByRole("button", { name: "Filters" });
    await user.click(trigger);

    const drawer = screen.getByRole("dialog", { name: "Filter shipments" });
    expect(drawer).toHaveAccessibleDescription("Narrow the list by route and status.");
    expect(drawer).toHaveAttribute("data-side", "end");
    expect(drawer).toContainElement(document.activeElement as HTMLElement);

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("has a labelled close button", async () => {
    const user = userEvent.setup();
    render(<Example closeLabel="ዝጋ" />);
    await user.click(screen.getByRole("button", { name: "Filters" }));
    await user.click(screen.getByRole("button", { name: "ዝጋ" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("applies side and size", async () => {
    const user = userEvent.setup();
    render(<Example side="start" size="lg" />);
    await user.click(screen.getByRole("button", { name: "Filters" }));
    const drawer = screen.getByRole("dialog");
    expect(drawer).toHaveAttribute("data-side", "start");
    expect(drawer).toHaveClass("max-w-lg");
  });
});
