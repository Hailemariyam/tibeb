import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "../button/button.js";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./collapsible.js";

describe("Collapsible", () => {
  it("shows and hides its content from a Button trigger, by mouse and keyboard", async () => {
    const user = userEvent.setup();
    render(
      <Collapsible>
        <CollapsibleTrigger asChild>
          <Button variant="ghost">Show 3 more branches</Button>
        </CollapsibleTrigger>
        <CollapsibleContent>Piassa, Kazanchis, Sarbet</CollapsibleContent>
      </Collapsible>,
    );
    const trigger = screen.getByRole("button", { name: "Show 3 more branches" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveAttribute("data-slot", "collapsible-trigger");
    expect(screen.queryByText("Piassa, Kazanchis, Sarbet")).not.toBeInTheDocument();

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const content = screen.getByText("Piassa, Kazanchis, Sarbet");
    expect(trigger).toHaveAttribute("aria-controls", content.id);

    trigger.focus();
    await user.keyboard("{Enter}");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Piassa, Kazanchis, Sarbet")).not.toBeInTheDocument();
  });

  it("follows a controlled open state", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <Collapsible open={false} onOpenChange={onOpenChange}>
        <CollapsibleTrigger>Order details</CollapsibleTrigger>
        <CollapsibleContent>2 × Yirgacheffe, 250 g</CollapsibleContent>
      </Collapsible>,
    );
    await user.click(screen.getByRole("button", { name: "Order details" }));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByText("2 × Yirgacheffe, 250 g")).not.toBeInTheDocument();

    rerender(
      <Collapsible open onOpenChange={onOpenChange}>
        <CollapsibleTrigger>Order details</CollapsibleTrigger>
        <CollapsibleContent>2 × Yirgacheffe, 250 g</CollapsibleContent>
      </Collapsible>,
    );
    expect(screen.getByText("2 × Yirgacheffe, 250 g")).toBeVisible();
  });

  it("starts open with defaultOpen, merges classes and stays shut when disabled", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <Collapsible defaultOpen data-testid="root">
        <CollapsibleTrigger>Notifications</CollapsibleTrigger>
        <CollapsibleContent className="custom-content">Email and SMS</CollapsibleContent>
      </Collapsible>,
    );
    const content = screen.getByText("Email and SMS");
    expect(content).toHaveClass("custom-content", "overflow-hidden");
    expect(content).toHaveAttribute("data-slot", "collapsible-content");
    expect(content).toHaveAttribute("data-state", "open");
    expect(screen.getByTestId("root")).toHaveAttribute("data-slot", "collapsible");

    rerender(
      <Collapsible key="disabled" disabled>
        <CollapsibleTrigger>Notifications</CollapsibleTrigger>
        <CollapsibleContent>Email and SMS</CollapsibleContent>
      </Collapsible>,
    );
    const trigger = screen.getByRole("button", { name: "Notifications" });
    expect(trigger).toBeDisabled();
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });
});
