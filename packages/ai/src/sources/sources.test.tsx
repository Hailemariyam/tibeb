import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Sources } from "./sources.js";

describe("Sources", () => {
  it("collapses the sources under a count and lists them as safe links", async () => {
    const user = userEvent.setup();
    render(
      <Sources
        sources={[
          { title: "December price board", href: "https://www.example.org/prices" },
          {
            title: "Shipping calendar",
            href: "https://example.com/ships",
            description: "Djibouti",
          },
          { title: "Bad link", href: "javascript:alert(1)" },
        ]}
      />,
    );
    const trigger = screen.getByRole("button", { name: "Used 3 sources" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await user.click(trigger);
    const link = screen.getByRole("link", { name: /December price board/ });
    expect(link).toHaveAttribute("href", "https://www.example.org/prices");
    expect(link).toHaveAttribute("rel", "noreferrer");
    expect(link).toHaveTextContent("example.org");
    expect(screen.getAllByRole("link")).toHaveLength(2);
    expect(screen.getByText("Bad link")).toBeInTheDocument();
  });

  it("renders nothing without sources and accepts a custom label", () => {
    const { container, rerender } = render(<Sources sources={[]} />);
    expect(container).toBeEmptyDOMElement();
    rerender(
      <Sources
        sources={[{ title: "Price board", href: "https://example.org" }]}
        label={(count) => `${count} ምንጭ`}
      />,
    );
    expect(screen.getByRole("button", { name: "1 ምንጭ" })).toBeInTheDocument();
  });
});
