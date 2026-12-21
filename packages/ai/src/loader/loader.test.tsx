import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Loader } from "./loader.js";

describe("Loader", () => {
  it("is a status with hidden text and still dots under reduced motion", () => {
    const { container } = render(<Loader label="Buna Desk is typing" className="ms-2" />);
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("Buna Desk is typing");
    expect(status).toHaveClass("ms-2");
    expect(status).toHaveAttribute("data-slot", "loader");
    const dots = container.querySelectorAll("[aria-hidden=true]");
    expect(dots).toHaveLength(3);
    for (const dot of dots) expect(dot).toHaveClass("animate-bounce", "motion-reduce:animate-none");
  });
});
