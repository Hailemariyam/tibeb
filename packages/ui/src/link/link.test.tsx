import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Button } from "../button/button.js";
import { Link, LinkProvider, type LinkComponentProps } from "./link.js";

function RouterLink({ children, ...props }: LinkComponentProps) {
  return (
    <a data-router="" {...props}>
      {children}
    </a>
  );
}

describe("Link", () => {
  it("is a plain, underlined anchor without a provider", () => {
    render(<Link href="/pricing">Pricing</Link>);
    const link = screen.getByRole("link", { name: "Pricing" });
    expect(link).toHaveAttribute("href", "/pricing");
    expect(link).not.toHaveAttribute("data-router");
    expect(link.className).toContain("underline");
  });

  it("renders the router link with every prop, including inside a button", () => {
    render(
      <LinkProvider linkComponent={RouterLink}>
        <Link href="/docs" aria-describedby="hint">
          Docs
        </Link>
        <Button asChild>
          <Link unstyled href="/signup">
            Start free
          </Link>
        </Button>
      </LinkProvider>,
    );
    const docs = screen.getByRole("link", { name: "Docs" });
    expect(docs).toHaveAttribute("data-router");
    expect(docs).toHaveAttribute("aria-describedby", "hint");

    const signup = screen.getByRole("link", { name: "Start free" });
    expect(signup).toHaveAttribute("data-router");
    expect(signup).toHaveAttribute("data-slot", "button");
    expect(signup.className).not.toContain("underline");
  });
});
