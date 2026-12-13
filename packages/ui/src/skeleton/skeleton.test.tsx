import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Skeleton } from "./skeleton.js";

describe("Skeleton", () => {
  it("is hidden from assistive technology and respects reduced motion", () => {
    render(<Skeleton data-testid="placeholder" className="h-4 w-48 rounded-full" />);
    const skeleton = screen.getByTestId("placeholder");
    expect(skeleton).toHaveAttribute("aria-hidden", "true");
    expect(skeleton).toHaveClass("animate-pulse", "motion-reduce:animate-none", "rounded-full");
    expect(skeleton).not.toHaveClass("rounded-md");
  });
});
