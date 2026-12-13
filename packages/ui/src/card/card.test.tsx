import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./card.js";

describe("Card", () => {
  function Example(props: { variant?: "elevated" | "outline" | "filled" }) {
    return (
      <Card data-testid="card" {...props}>
        <CardHeader>
          <CardTitle>Monthly revenue</CardTitle>
          <CardDescription>Compared with last month</CardDescription>
          <CardAction>
            <button>Export</button>
          </CardAction>
        </CardHeader>
        <CardContent>ETB 1,240,000</CardContent>
        <CardFooter>Updated today</CardFooter>
      </Card>
    );
  }

  it("composes its parts with data-slot hooks", () => {
    render(<Example />);
    const card = screen.getByTestId("card");
    for (const slot of [
      "card-header",
      "card-title",
      "card-description",
      "card-action",
      "card-content",
      "card-footer",
    ]) {
      expect(card.querySelector(`[data-slot="${slot}"]`), slot).toBeInTheDocument();
    }
  });

  it("renders the title as a level 3 heading by default", () => {
    render(<Example />);
    expect(screen.getByRole("heading", { level: 3, name: "Monthly revenue" })).toBeInTheDocument();
  });

  it("lets the title use another heading level", () => {
    render(<CardTitle as="h2">Orders</CardTitle>);
    expect(screen.getByRole("heading", { level: 2, name: "Orders" })).toBeInTheDocument();
  });

  it.each([
    ["elevated", "shadow-sm"],
    ["outline", "border"],
    ["filled", "bg-muted"],
  ] as const)("applies the %s variant", (variant, expected) => {
    render(<Example variant={variant} />);
    expect(screen.getByTestId("card")).toHaveClass(expected);
  });

  it("merges custom classes", () => {
    render(<Card data-testid="card" className="max-w-sm py-2" />);
    const card = screen.getByTestId("card");
    expect(card).toHaveClass("max-w-sm", "py-2");
    expect(card).not.toHaveClass("py-card");
  });
});
