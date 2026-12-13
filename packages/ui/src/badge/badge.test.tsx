import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Badge, badgeVariants } from "./badge.js";

describe("Badge", () => {
  it("renders a neutral soft badge by default", () => {
    render(<Badge>Draft</Badge>);
    const badge = screen.getByText("Draft");
    expect(badge.tagName).toBe("SPAN");
    expect(badge).toHaveClass("bg-muted", "text-foreground", "h-6");
  });

  it.each([
    ["success", "solid", "bg-success"],
    ["success", "soft", "bg-success-soft"],
    ["warning", "outline", "text-warning-emphasis"],
    ["destructive", "soft", "text-destructive-emphasis"],
    ["info", "solid", "text-info-foreground"],
  ] as const)("combines the %s tone with the %s appearance", (tone, appearance, expected) => {
    render(
      <Badge tone={tone} appearance={appearance}>
        Status
      </Badge>,
    );
    expect(screen.getByText("Status")).toHaveClass(expected);
  });

  it("defines a class combination for every tone and appearance", () => {
    const tones = [
      "neutral",
      "primary",
      "secondary",
      "accent",
      "success",
      "warning",
      "destructive",
      "info",
    ] as const;
    const appearances = ["solid", "soft", "outline"] as const;
    for (const tone of tones) {
      for (const appearance of appearances) {
        const classes = badgeVariants({ tone, appearance });
        expect(classes, `${tone}/${appearance}`).toMatch(/\btext-/);
      }
    }
  });

  it("renders its child element when asChild is set", () => {
    render(
      <Badge asChild tone="primary">
        <a href="/inbox">12 new</a>
      </Badge>,
    );
    expect(screen.getByRole("link", { name: "12 new" })).toHaveClass("bg-primary-soft");
  });
});
