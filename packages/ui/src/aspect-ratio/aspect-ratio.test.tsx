import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AspectRatio } from "./aspect-ratio.js";

describe("AspectRatio", () => {
  it("reserves height from the ratio", () => {
    render(
      <AspectRatio ratio={16 / 9}>
        <img src="/media/market.jpg" alt="Merkato market at dusk" />
      </AspectRatio>,
    );
    const image = screen.getByRole("img", { name: "Merkato market at dusk" });
    const root = image.closest("[data-slot=aspect-ratio]") as HTMLElement;
    expect(root.parentElement).toHaveStyle({ paddingBottom: "56.25%" });
  });
});
