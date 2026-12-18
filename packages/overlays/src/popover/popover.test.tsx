import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { Button } from "@tibeb-ui/ui";
import { describe, expect, it } from "vitest";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "./popover.js";

function Example({ arrow = false }: { arrow?: boolean }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">Share</Button>
      </PopoverTrigger>
      <PopoverContent arrow={arrow} aria-label="Share options">
        <p>Anyone at Abyssinia Logistics with the link can view.</p>
        <PopoverClose asChild>
          <Button size="sm">Done</Button>
        </PopoverClose>
      </PopoverContent>
    </Popover>
  );
}

describe("Popover", () => {
  it("opens from its trigger, moves focus in, and restores it on Escape", async () => {
    const user = userEvent.setup();
    render(<Example />);
    const trigger = screen.getByRole("button", { name: "Share" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    await user.click(trigger);
    const content = screen.getByRole("dialog", { name: "Share options" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(content).toHaveAttribute("data-slot", "popover-content");
    expect(content).toContainElement(document.activeElement as HTMLElement);

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("closes from a PopoverClose inside it", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(screen.getByRole("button", { name: "Share" }));
    await user.click(screen.getByRole("button", { name: "Done" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("draws an arrow only when asked", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<Example />);
    await user.click(screen.getByRole("button", { name: "Share" }));
    expect(document.querySelector("[data-slot=popover-arrow]")).toBeNull();
    unmount();

    render(<Example arrow />);
    await user.click(screen.getByRole("button", { name: "Share" }));
    expect(document.querySelector("[data-slot=popover-arrow]")).not.toBeNull();
  });
});
