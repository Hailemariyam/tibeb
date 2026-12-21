import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Tool } from "./tool.js";

describe("Tool", () => {
  it("shows the status and reveals input and output as JSON", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Tool
        name="get_export_prices"
        title="Checked export prices"
        status="completed"
        input={{ region: "Sidama", grade: "G1" }}
        output={{ usdPerKg: 6.85 }}
        className="max-w-md"
      />,
    );
    const trigger = screen.getByRole("button", { name: /Checked export prices/ });
    expect(trigger).toHaveTextContent("get_export_prices");
    expect(trigger).toHaveTextContent("Completed");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(container.firstElementChild).toHaveClass("max-w-md");
    expect(container.firstElementChild).toHaveAttribute("data-status", "completed");

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const blocks = container.querySelectorAll("[data-slot=code-block]");
    expect(blocks).toHaveLength(2);
    expect(blocks[0]).toHaveTextContent('"region": "Sidama"');
    expect(blocks[1]).toHaveTextContent('"usdPerKg": 6.85');
  });

  it("shows the error instead of the output", () => {
    render(
      <Tool
        name="book_truck"
        status="error"
        defaultOpen
        input={{ from: "Hawassa" }}
        errorText="No trucks are free before Monday."
      />,
    );
    expect(screen.getByRole("button", { name: /book_truck/ })).toHaveTextContent("Error");
    expect(screen.getByText("No trucks are free before Monday.")).toBeInTheDocument();
  });

  it("cannot be opened when there is nothing to show", () => {
    render(<Tool name="get_weather" status="running" />);
    expect(screen.getByRole("button", { name: /get_weather/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: /get_weather/ })).toHaveTextContent("Running");
  });
});
