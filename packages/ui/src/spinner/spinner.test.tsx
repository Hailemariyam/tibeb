import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Spinner } from "./spinner.js";

describe("Spinner", () => {
  it("announces a loading status with a default label", () => {
    render(<Spinner />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading");
  });

  it("uses a custom label", () => {
    render(<Spinner label="Fetching orders" />);
    expect(screen.getByRole("status")).toHaveTextContent("Fetching orders");
  });

  it("can be decorative", () => {
    const { container } = render(<Spinner decorative />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
  });

  it("applies size classes to the icon and custom classes to the wrapper", () => {
    const { container } = render(<Spinner size="lg" className="text-primary" />);
    expect(container.firstElementChild).toHaveClass("text-primary");
    expect(container.querySelector("svg")).toHaveClass("size-6", "animate-spin");
  });
});
