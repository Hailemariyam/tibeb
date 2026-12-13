import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { IconButton } from "./icon-button.js";

function Icon() {
  return <svg aria-hidden="true" data-testid="icon" />;
}

describe("IconButton", () => {
  it("is named by its label and activates", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <IconButton label="Delete invoice" onClick={onClick}>
        <Icon />
      </IconButton>,
    );
    const button = screen.getByRole("button", { name: "Delete invoice" });
    expect(button).toHaveAttribute("data-slot", "icon-button");
    expect(button).toHaveClass("size-control-md", "hover:bg-muted");
    await user.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("maps sizes and variants onto Button", () => {
    render(
      <IconButton label="Add" size="lg" variant="primary">
        <Icon />
      </IconButton>,
    );
    expect(screen.getByRole("button", { name: "Add" })).toHaveClass(
      "size-control-lg",
      "bg-primary",
    );
  });

  it("can render a link", () => {
    render(
      <IconButton label="Open settings" asChild>
        <a href="/settings">
          <Icon />
        </a>
      </IconButton>,
    );
    expect(screen.getByRole("link", { name: "Open settings" })).toHaveAttribute(
      "href",
      "/settings",
    );
  });
});
