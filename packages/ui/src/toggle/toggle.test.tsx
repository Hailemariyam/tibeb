import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { Bold } from "lucide-react";
import { describe, expect, it, vi } from "vitest";
import { Toggle } from "./toggle.js";

describe("Toggle", () => {
  it("flips aria-pressed with a click, Space and Enter", async () => {
    const user = userEvent.setup();
    const onPressedChange = vi.fn();
    render(<Toggle onPressedChange={onPressedChange}>Bookmark</Toggle>);
    const toggle = screen.getByRole("button", { name: "Bookmark" });
    expect(toggle).toHaveAttribute("aria-pressed", "false");

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(toggle).toHaveAttribute("data-state", "on");
    expect(onPressedChange).toHaveBeenLastCalledWith(true);

    await user.keyboard(" ");
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    await user.keyboard("{Enter}");
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(onPressedChange).toHaveBeenCalledTimes(3);
  });

  it("follows a controlled pressed value", async () => {
    const user = userEvent.setup();
    const onPressedChange = vi.fn();
    const { rerender } = render(
      <Toggle pressed={false} onPressedChange={onPressedChange}>
        Bookmark
      </Toggle>,
    );
    const toggle = screen.getByRole("button", { name: "Bookmark" });
    await user.click(toggle);
    expect(onPressedChange).toHaveBeenCalledWith(true);
    expect(toggle).toHaveAttribute("aria-pressed", "false");

    rerender(
      <Toggle pressed onPressedChange={onPressedChange}>
        Bookmark
      </Toggle>,
    );
    expect(toggle).toHaveAttribute("aria-pressed", "true");
  });

  it("marks icon-only toggles so they render square, and merges classes", () => {
    render(
      <>
        <Toggle aria-label="Bold" variant="outline" size="sm" className="custom">
          <Bold aria-hidden="true" />
        </Toggle>
        <Toggle>
          <Bold aria-hidden="true" /> Bold text
        </Toggle>
      </>,
    );
    const iconOnly = screen.getByRole("button", { name: "Bold" });
    expect(iconOnly).toHaveAttribute("data-slot", "toggle");
    expect(iconOnly).toHaveAttribute("data-icon-only");
    expect(iconOnly).toHaveAttribute("data-variant", "outline");
    expect(iconOnly).toHaveAttribute("data-size", "sm");
    expect(iconOnly).toHaveClass("custom", "h-control-sm");
    expect(screen.getByRole("button", { name: "Bold text" })).not.toHaveAttribute("data-icon-only");
  });

  it("ignores presses while disabled", async () => {
    const user = userEvent.setup();
    const onPressedChange = vi.fn();
    render(
      <Toggle disabled onPressedChange={onPressedChange}>
        Bookmark
      </Toggle>,
    );
    const toggle = screen.getByRole("button", { name: "Bookmark" });
    expect(toggle).toBeDisabled();
    await user.click(toggle);
    expect(onPressedChange).not.toHaveBeenCalled();
  });
});
