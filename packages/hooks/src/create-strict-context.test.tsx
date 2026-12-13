import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { createStrictContext } from "./create-strict-context.js";

const [CountProvider, useCount] = createStrictContext<number>("Count");

function Reader() {
  return <output>{useCount()}</output>;
}

describe("createStrictContext", () => {
  it("provides values to consumers", () => {
    render(
      <CountProvider value={7}>
        <Reader />
      </CountProvider>,
    );
    expect(screen.getByRole("status")).toHaveTextContent("7");
  });

  it("throws a descriptive error outside the provider", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Reader />)).toThrow("useCount must be used within <CountProvider>");
  });
});
