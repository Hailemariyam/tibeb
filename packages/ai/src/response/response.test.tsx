import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { parseMarkdown } from "./markdown.js";
import { MessageResponse } from "./response.js";

describe("MessageResponse", () => {
  it("renders headings, emphasis, inline code, lists and quotes", () => {
    const { container } = render(
      <MessageResponse headingLevel={2}>
        {[
          "# Sidama lots",
          "Prices are **firm** and *rising*, see `lot-0412`.",
          "",
          "## Next steps",
          "1. Confirm the grade",
          "2. Book the truck",
          "   - Hawassa to Djibouti",
          "",
          "> Shipping closes Friday.",
        ].join("\n")}
      </MessageResponse>,
    );
    expect(screen.getByRole("heading", { level: 2, name: "Sidama lots" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: "Next steps" })).toBeInTheDocument();
    expect(screen.getByText("firm").tagName).toBe("STRONG");
    expect(screen.getByText("rising").tagName).toBe("EM");
    expect(screen.getByText("lot-0412").tagName).toBe("CODE");
    const lists = screen.getAllByRole("list");
    expect(lists[0]?.tagName).toBe("OL");
    expect(screen.getByText("Hawassa to Djibouti").closest("ul")).toBeInTheDocument();
    expect(container.querySelector("blockquote")).toHaveTextContent("Shipping closes Friday.");
  });

  it("keeps safe links, opens them with noreferrer, and turns unsafe ones into text", () => {
    render(
      <MessageResponse>
        {
          "See [the price board](https://example.org/prices) or [this](javascript:alert(1)) and <img src=x onerror=alert(1)>."
        }
      </MessageResponse>,
    );
    const link = screen.getByRole("link", { name: /^the price board/ });
    expect(link).toHaveAttribute("href", "https://example.org/prices");
    expect(link).toHaveAttribute("rel", "noreferrer");
    expect(link).toHaveAttribute("target", "_blank");
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByText(/<img src=x onerror=alert\(1\)>/)).toBeInTheDocument();
    expect(document.querySelector("img")).toBeNull();
  });

  it("renders fenced code with a CodeBlock, also while the fence is still open", () => {
    const { container, rerender } = render(
      <MessageResponse>{"Run this:\n\n```bash\npnpm add @tibeb-ui/ai\n```"}</MessageResponse>,
    );
    const block = container.querySelector("[data-slot=code-block]");
    expect(block).toHaveAttribute("data-language", "bash");
    expect(block).toHaveTextContent("pnpm add @tibeb-ui/ai");

    rerender(
      <MessageResponse>{"```ts\nconst bags = 312;\nconst unfinished = **tr"}</MessageResponse>,
    );
    const open = container.querySelector("[data-slot=code-block]");
    expect(open).toHaveAttribute("data-language", "ts");
    expect(open).toHaveTextContent("const unfinished = **tr");
    expect(container.querySelector("strong")).toBeNull();
  });

  it("formats unfinished emphasis while streaming and renders tables", () => {
    render(
      <MessageResponse>
        {"| Grade | USD/kg |\n| :-- | --: |\n| G1 | 6.85 |\n| G2 | 5.40 |\n\nThat is **a good pri"}
      </MessageResponse>,
    );
    expect(screen.getByRole("columnheader", { name: "USD/kg" })).toHaveClass("text-end");
    expect(screen.getByRole("cell", { name: "6.85" })).toBeInTheDocument();
    expect(screen.getByText("a good pri").tagName).toBe("STRONG");
  });
});

describe("parseMarkdown", () => {
  it("leaves arithmetic and snake_case alone", () => {
    expect(parseMarkdown("3*4 and my_lot_id")).toEqual([
      { type: "paragraph", children: [{ type: "text", value: "3*4 and my_lot_id" }] },
    ]);
  });

  it("starts a table as soon as its divider starts streaming in", () => {
    const [table] = parseMarkdown("| Grade | USD/kg |\n| :-");
    expect(table).toMatchObject({ type: "table", rows: [] });
    expect(parseMarkdown("| Grade | USD/kg |\nnot a divider")[0]?.type).toBe("paragraph");
  });
});
