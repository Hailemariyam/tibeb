import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Suggestion, Suggestions } from "./suggestions.js";

describe("Suggestions", () => {
  it("is a named group of chips that pass their prompt to onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <Suggestions className="mt-2">
        <Suggestion suggestion="Price of Guji G1 today?" onSelect={onSelect} />
        <Suggestion suggestion="የዛሬው የቡና ዋጋ ስንት ነው?" lang="am" onSelect={onSelect} />
      </Suggestions>,
    );
    const group = screen.getByRole("group", { name: "Suggestions" });
    expect(group).toHaveClass("overflow-x-auto", "mt-2");
    const amharic = screen.getByRole("button", { name: "የዛሬው የቡና ዋጋ ስንት ነው?" });
    expect(amharic).toHaveAttribute("lang", "am");
    await user.click(amharic);
    expect(onSelect).toHaveBeenCalledWith("የዛሬው የቡና ዋጋ ስንት ነው?");
    await user.keyboard("{Shift>}{Tab}{/Shift}{Enter}");
    expect(onSelect).toHaveBeenLastCalledWith("Price of Guji G1 today?");
  });

  it("wraps instead of scrolling with wrap", () => {
    render(
      <Suggestions wrap aria-label="Try asking">
        <Suggestion suggestion="Shipping dates" />
      </Suggestions>,
    );
    const group = screen.getByRole("group", { name: "Try asking" });
    expect(group).toHaveClass("flex-wrap");
    expect(group).not.toHaveClass("overflow-x-auto");
  });
});
