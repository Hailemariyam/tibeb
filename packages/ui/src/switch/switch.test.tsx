import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Switch } from "./switch.js";

describe("Switch", () => {
  it("toggles with click, Space and Enter", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(<Switch aria-label="Dark mode" onCheckedChange={onCheckedChange} />);
    const control = screen.getByRole("switch", { name: "Dark mode" });
    expect(control).toHaveAttribute("aria-checked", "false");

    await user.click(control);
    expect(control).toHaveAttribute("aria-checked", "true");
    await user.keyboard(" ");
    await user.keyboard("{Enter}");
    expect(onCheckedChange.mock.calls).toEqual([[true], [false], [true]]);
  });

  it("follows a controlled value", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(<Switch aria-label="Alerts" checked onCheckedChange={onCheckedChange} />);
    await user.click(screen.getByRole("switch"));
    expect(onCheckedChange).toHaveBeenCalledWith(false);
    expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "true");
  });

  it("applies size classes to the track and thumb", () => {
    render(<Switch aria-label="Compact" size="sm" />);
    const control = screen.getByRole("switch");
    expect(control).toHaveClass("h-4", "w-7");
    expect(control.querySelector("[data-slot=switch-thumb]")).toHaveClass("size-3");
  });

  it("can be disabled and marked invalid", () => {
    render(<Switch aria-label="Sync" disabled invalid />);
    const control = screen.getByRole("switch");
    expect(control).toBeDisabled();
    expect(control).toHaveAttribute("aria-invalid", "true");
  });
});
