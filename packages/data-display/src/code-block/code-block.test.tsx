import { act, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CodeBlock, CodeBlockGroup } from "./code-block.js";
import { toCodeBlockLanguage } from "./highlight.js";

const source = `import { Button } from "@tibeb-ui/ui";

export function Order() {
  return <Button>Order 12 kg</Button>;
}
`;

function stubOverflow(overflowing: boolean) {
  vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockReturnValue(overflowing ? 900 : 0);
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(overflowing ? 300 : 0);
}

describe("CodeBlock", () => {
  it("renders highlighted lines, a filename header and its slots", () => {
    const { container } = render(
      <CodeBlock code={source} filename="order.tsx" className="my-4" data-testid="block" />,
    );
    const block = screen.getByTestId("block");
    expect(block).toHaveAttribute("data-slot", "code-block");
    expect(block).toHaveAttribute("dir", "ltr");
    expect(block).toHaveClass("my-4", "rounded-lg");
    expect(screen.getByText("order.tsx")).toHaveAttribute("data-slot", "code-block-filename");
    // Trailing blank lines are dropped; the blank line inside is kept.
    expect(container.querySelectorAll("[data-slot=code-block-line]")).toHaveLength(5);
    const keyword = screen.getAllByText("import")[0];
    expect(keyword).toHaveClass("sh__token--keyword");
    expect(keyword?.getAttribute("style")).toContain("var(--sh-keyword)");
    expect(screen.getAllByText("Button", { selector: ".sh__token--entity" })).toHaveLength(2);
  });

  it("copies the code, renames the button and announces it politely", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    const onCopy = vi.fn();
    render(<CodeBlock code={source} onCopy={onCopy} />);

    await user.click(screen.getByRole("button", { name: "Copy code" }));
    expect(writeText).toHaveBeenCalledWith(source.trimEnd());
    expect(onCopy).toHaveBeenCalledWith(source.trimEnd());
    expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Copied to clipboard");
  });

  it("numbers and marks lines without exposing the numbers", () => {
    const { container } = render(
      <CodeBlock code={source} showLineNumbers highlightLines={[3, 4]} wrap />,
    );
    const lines = container.querySelectorAll("[data-slot=code-block-line]");
    expect(lines[2]).toHaveAttribute("data-highlighted");
    expect(lines[3]).toHaveAttribute("data-highlighted");
    expect(lines[0]).not.toHaveAttribute("data-highlighted");
    const number = lines[2]?.querySelector("[data-slot=code-block-line-number]");
    expect(number).toHaveTextContent("3");
    expect(number).toHaveAttribute("aria-hidden", "true");
    expect(lines[2]?.lastElementChild).toHaveClass("whitespace-pre-wrap");
  });

  it("becomes a named, focusable region only when the code scrolls", async () => {
    stubOverflow(false);
    const { rerender } = render(<CodeBlock code={source} language="tsx" maxHeight={120} />);
    expect(screen.queryByRole("region")).not.toBeInTheDocument();

    vi.restoreAllMocks();
    stubOverflow(true);
    rerender(<CodeBlock key="tall" code={source} language="tsx" maxHeight={120} />);
    const region = await screen.findByRole("region", { name: "TSX code" });
    expect(region).toHaveAttribute("tabindex", "0");
    expect(region.style.getPropertyValue("--code-block-max-height")).toBe("120px");
  });

  it("maps fence names to supported languages", () => {
    expect(toCodeBlockLanguage("TypeScript")).toBe("ts");
    expect(toCodeBlockLanguage("sh")).toBe("bash");
    expect(toCodeBlockLanguage("python")).toBe("text");
    expect(toCodeBlockLanguage(undefined)).toBe("text");
  });
});

describe("CodeBlockGroup", () => {
  it("switches tabs with arrow keys and copies the shown tab", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    const onValueChange = vi.fn();
    render(
      <CodeBlockGroup
        label="Package manager"
        onValueChange={onValueChange}
        items={[
          { value: "pnpm", label: "pnpm", language: "bash", code: "pnpm add @tibeb-ui/ai" },
          { value: "npm", label: "npm", language: "bash", code: "npm install @tibeb-ui/ai" },
          { value: "bun", label: "bun", language: "bash", code: "bun add @tibeb-ui/ai" },
        ]}
      />,
    );
    expect(screen.getByRole("tablist", { name: "Package manager" })).toBeInTheDocument();
    const pnpm = screen.getByRole("tab", { name: "pnpm" });
    expect(pnpm).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel", { name: "pnpm" })).toHaveTextContent("pnpm add");

    await user.click(pnpm);
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "npm" })).toHaveFocus();
    expect(onValueChange).toHaveBeenLastCalledWith("npm");
    expect(screen.getByRole("tabpanel", { name: "npm" })).toHaveTextContent("npm install");

    await user.keyboard("{End}");
    expect(screen.getByRole("tab", { name: "bun" })).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "pnpm" })).toHaveFocus();

    await act(async () => {
      await user.click(screen.getByRole("button", { name: "Copy code" }));
    });
    expect(writeText).toHaveBeenCalledWith("pnpm add @tibeb-ui/ai");
  });
});
