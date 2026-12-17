import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Heading, Prose, Text } from "./typography.js";

describe("Heading", () => {
  it("renders the level's element with a matching default size", () => {
    render(<Heading level={3}>Recent orders</Heading>);
    const heading = screen.getByRole("heading", { level: 3, name: "Recent orders" });
    expect(heading.tagName).toBe("H3");
    expect(heading).toHaveClass("text-2xl", "font-heading");
  });

  it("separates visual size from the outline level", () => {
    render(
      <Heading level={1} size="md">
        Settings
      </Heading>,
    );
    expect(screen.getByRole("heading", { level: 1 })).toHaveClass("text-xl");
  });
});

describe("Text", () => {
  it("renders a paragraph with tone and size", () => {
    render(
      <Text tone="muted" size="sm">
        Updated 5 minutes ago
      </Text>,
    );
    const text = screen.getByText("Updated 5 minutes ago");
    expect(text.tagName).toBe("P");
    expect(text).toHaveClass("text-muted-foreground", "text-sm");
  });

  it("styles another element with asChild", () => {
    render(
      <Text asChild weight="semibold">
        <span>ETB 12,400</span>
      </Text>,
    );
    const text = screen.getByText("ETB 12,400");
    expect(text.tagName).toBe("SPAN");
    expect(text).toHaveClass("font-semibold");
  });
});

describe("Prose", () => {
  it("styles content it doesn't render itself, at a chosen size", () => {
    render(
      <Prose size="sm" aria-label="Article">
        <h2>Payments</h2>
        <p>
          Read the <a href="/vat">VAT guide</a>.
        </p>
      </Prose>,
    );
    const prose = screen.getByLabelText("Article");
    expect(prose).toHaveAttribute("data-slot", "prose");
    expect(prose).toHaveClass("text-sm", "max-w-[70ch]");
    expect(screen.getByRole("heading", { level: 2, name: "Payments" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "VAT guide" })).toHaveAttribute("href", "/vat");
  });
});
