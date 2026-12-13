import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Button } from "../button/button.js";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./tooltip.js";

function Example() {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button>Export</Button>
      </TooltipTrigger>
      <TooltipContent>Download as CSV</TooltipContent>
    </Tooltip>
  );
}

describe("Tooltip", () => {
  it("shows on keyboard focus and describes the trigger", async () => {
    const user = userEvent.setup();
    render(<Example />);
    const trigger = screen.getByRole("button", { name: "Export" });

    await user.tab();
    expect(trigger).toHaveFocus();
    const tooltip = await screen.findByRole("tooltip");
    expect(tooltip).toHaveTextContent("Download as CSV");
    expect(trigger).toHaveAccessibleDescription("Download as CSV");
  });

  it("closes with Escape", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.tab();
    await screen.findByRole("tooltip");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("works inside a shared provider", async () => {
    const user = userEvent.setup();
    render(
      <TooltipProvider delayDuration={0}>
        <Example />
      </TooltipProvider>,
    );
    await user.tab();
    expect(await screen.findByRole("tooltip")).toBeInTheDocument();
  });

  it("can be controlled", () => {
    render(
      <Tooltip open>
        <TooltipTrigger>Info</TooltipTrigger>
        <TooltipContent className="max-w-sm">Always visible</TooltipContent>
      </Tooltip>,
    );
    const content = document.querySelector("[data-slot=tooltip-content]");
    expect(content).toHaveClass("max-w-sm", "bg-foreground");
    expect(content).not.toHaveClass("max-w-xs");
  });
});
