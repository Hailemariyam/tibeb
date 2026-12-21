import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EmptyState } from "./empty-state.js";

describe("EmptyState", () => {
  it("names the situation with a heading and offers the next step", () => {
    render(
      <EmptyState
        icon={<svg data-testid="icon" />}
        title="No posts match"
        description="Try another word or clear the category."
        actions={<button type="button">Clear filters</button>}
        level={3}
        variant="dashed"
      />,
    );
    expect(screen.getByRole("heading", { level: 3, name: "No posts match" })).toBeInTheDocument();
    expect(screen.getByText("Try another word or clear the category.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Clear filters" })).toBeInTheDocument();
    expect(screen.getByTestId("icon").parentElement).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("heading").closest("[data-slot=empty-state]")).toHaveClass(
      "border-dashed",
    );
  });

  it("marks each part with a data-slot and merges className", () => {
    render(
      <EmptyState
        icon={<svg />}
        title="No invoices yet"
        description="Create the first one."
        actions={<button type="button">New invoice</button>}
        className="min-h-64"
      />,
    );
    const root = screen.getByRole("heading", { level: 2 }).closest("[data-slot=empty-state]");
    expect(root).toHaveClass("min-h-64");
    for (const part of ["icon", "title", "description", "actions"]) {
      expect(root?.querySelector(`[data-slot=empty-state-${part}]`)).not.toBeNull();
    }
  });
});
