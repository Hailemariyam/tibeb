import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Progress } from "./progress.js";

function indicator() {
  return document.querySelector<HTMLElement>("[data-slot=progress-indicator]");
}

describe("Progress", () => {
  it("exposes its value as a named progress bar", () => {
    render(<Progress aria-label="Upload" value={36} />);
    const bar = screen.getByRole("progressbar", { name: "Upload" });
    expect(bar).toHaveAttribute("aria-valuenow", "36");
    expect(bar).toHaveAttribute("aria-valuemax", "100");
    expect(indicator()).toHaveStyle({ width: "36%" });
  });

  it("scales to a custom max and clamps out-of-range values", () => {
    const { rerender } = render(<Progress aria-label="Steps" value={3} max={4} />);
    expect(indicator()).toHaveStyle({ width: "75%" });
    rerender(<Progress aria-label="Steps" value={9} max={4} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "4");
    expect(indicator()).toHaveStyle({ width: "100%" });
  });

  it("is indeterminate without a value", () => {
    render(<Progress aria-label="Loading report" />);
    const bar = screen.getByRole("progressbar");
    expect(bar).not.toHaveAttribute("aria-valuenow");
    expect(bar).toHaveAttribute("data-state", "indeterminate");
    expect(indicator()).toHaveClass("animate-progress-indeterminate");
  });

  it("applies tone and size", () => {
    render(<Progress aria-label="Quota" value={92} tone="warning" size="lg" />);
    expect(screen.getByRole("progressbar")).toHaveClass("h-3");
    expect(indicator()).toHaveClass("bg-warning");
  });
});
