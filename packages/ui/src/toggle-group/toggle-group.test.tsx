import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group.js";

describe("ToggleGroup", () => {
  it("is a radio group in single mode: arrows move focus, Space chooses", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <ToggleGroup
        type="single"
        aria-label="Text alignment"
        defaultValue="start"
        onValueChange={onValueChange}
      >
        <ToggleGroupItem value="start">Start</ToggleGroupItem>
        <ToggleGroupItem value="center">Center</ToggleGroupItem>
        <ToggleGroupItem value="end">End</ToggleGroupItem>
      </ToggleGroup>,
    );
    expect(screen.getByRole("radiogroup", { name: "Text alignment" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Start" })).toBeChecked();

    await user.tab();
    expect(screen.getByRole("radio", { name: "Start" })).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { name: "Center" })).toHaveFocus();
    expect(onValueChange).not.toHaveBeenCalled();

    await user.keyboard(" ");
    expect(screen.getByRole("radio", { name: "Center" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Start" })).not.toBeChecked();
    expect(onValueChange).toHaveBeenLastCalledWith("center");
  });

  it("presses several items in multiple mode and follows a controlled value", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { rerender } = render(
      <ToggleGroup
        type="multiple"
        aria-label="Formatting"
        value={["bold"]}
        onValueChange={onValueChange}
      >
        <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
        <ToggleGroupItem value="italic">Italic</ToggleGroupItem>
      </ToggleGroup>,
    );
    expect(screen.getByRole("button", { name: "Bold" })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "Italic" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["bold", "italic"]);
    expect(screen.getByRole("button", { name: "Italic" })).toHaveAttribute("aria-pressed", "false");

    rerender(
      <ToggleGroup
        type="multiple"
        aria-label="Formatting"
        value={["bold", "italic"]}
        onValueChange={onValueChange}
      >
        <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
        <ToggleGroupItem value="italic">Italic</ToggleGroupItem>
      </ToggleGroup>,
    );
    expect(screen.getByRole("button", { name: "Italic" })).toHaveAttribute("aria-pressed", "true");
  });

  it("shares variant and size with its items, which may override them", () => {
    render(
      <ToggleGroup type="multiple" aria-label="View" variant="outline" size="sm" className="mine">
        <ToggleGroupItem value="a">A</ToggleGroupItem>
        <ToggleGroupItem value="b" size="lg">
          B
        </ToggleGroupItem>
      </ToggleGroup>,
    );
    const group = screen.getByRole("toolbar", { name: "View" });
    expect(group).toHaveAttribute("data-slot", "toggle-group");
    expect(group).toHaveAttribute("data-spacing", "0");
    expect(group).toHaveClass("mine");
    const a = screen.getByRole("button", { name: "A" });
    expect(a).toHaveAttribute("data-slot", "toggle-group-item");
    expect(a).toHaveAttribute("data-variant", "outline");
    expect(a).toHaveClass("h-control-sm", "rounded-none");
    expect(screen.getByRole("button", { name: "B" })).toHaveClass("h-control-lg");
  });

  it("separates items with a gap and moves with up and down arrows when vertical", async () => {
    const user = userEvent.setup();
    render(
      <ToggleGroup type="single" aria-label="Layer" orientation="vertical" spacing={2}>
        <ToggleGroupItem value="top">Top</ToggleGroupItem>
        <ToggleGroupItem value="bottom">Bottom</ToggleGroupItem>
      </ToggleGroup>,
    );
    const group = screen.getByRole("radiogroup", { name: "Layer" });
    expect(group).toHaveAttribute("data-orientation", "vertical");
    expect(group.style.gap).toBe("calc(var(--spacing) * 2)");
    expect(screen.getByRole("radio", { name: "Top" })).not.toHaveClass("rounded-none");

    await user.tab();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("radio", { name: "Bottom" })).toHaveFocus();
  });
});
