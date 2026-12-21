import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Button } from "../button/button.js";
import { Input } from "../input/input.js";
import { Label } from "../label/label.js";
import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from "./button-group.js";

describe("ButtonGroup", () => {
  it("is a named group whose buttons keep their own Tab stops", async () => {
    const user = userEvent.setup();
    render(
      <ButtonGroup aria-label="Message actions" className="mine">
        <Button variant="outline">Archive</Button>
        <Button variant="outline">Report</Button>
      </ButtonGroup>,
    );
    const group = screen.getByRole("group", { name: "Message actions" });
    expect(group).toHaveAttribute("data-slot", "button-group");
    expect(group).toHaveAttribute("data-orientation", "horizontal");
    expect(group).toHaveClass("mine", "flex");

    await user.tab();
    expect(screen.getByRole("button", { name: "Archive" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "Report" })).toHaveFocus();
  });

  it("runs the separator across the group and hides it from screen readers", () => {
    const { rerender } = render(
      <ButtonGroup aria-label="Publish">
        <Button variant="secondary">Publish</Button>
        <ButtonGroupSeparator />
        <Button variant="secondary">Schedule</Button>
      </ButtonGroup>,
    );
    const separator = document.querySelector("[data-slot=button-group-separator]");
    expect(separator).toHaveAttribute("data-orientation", "vertical");
    expect(separator).toHaveAttribute("role", "none");
    expect(screen.queryByRole("separator")).not.toBeInTheDocument();

    rerender(
      <ButtonGroup aria-label="Publish" orientation="vertical">
        <Button variant="secondary">Publish</Button>
        <ButtonGroupSeparator />
        <Button variant="secondary">Schedule</Button>
      </ButtonGroup>,
    );
    expect(screen.getByRole("group")).toHaveAttribute("data-orientation", "vertical");
    expect(document.querySelector("[data-slot=button-group-separator]")).toHaveAttribute(
      "data-orientation",
      "horizontal",
    );
  });

  it("joins text to a field, and names the field through asChild", () => {
    render(
      <ButtonGroup>
        <ButtonGroupText asChild className="mine">
          <Label htmlFor="site">https://</Label>
        </ButtonGroupText>
        <Input id="site" />
      </ButtonGroup>,
    );
    const text = screen.getByText("https://");
    expect(text.tagName).toBe("LABEL");
    expect(text).toHaveAttribute("data-slot", "button-group-text");
    expect(text).toHaveClass("mine", "bg-muted");
    expect(screen.getByRole("textbox", { name: "https://" })).toBeInTheDocument();
  });
});
