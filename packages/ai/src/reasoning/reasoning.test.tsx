import { act, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Reasoning, ReasoningContent, ReasoningTrigger } from "./reasoning.js";

function Thinking({ streaming, duration }: { streaming: boolean; duration?: number }) {
  return (
    <Reasoning streaming={streaming} duration={duration}>
      <ReasoningTrigger />
      <ReasoningContent>Checking the **Sidama** price board.</ReasoningContent>
    </Reasoning>
  );
}

describe("Reasoning", () => {
  afterEach(() => vi.useRealTimers());

  it("opens while thinking, then closes and says how long it took", () => {
    vi.useFakeTimers();
    const { rerender } = render(<Thinking streaming={false} />);
    expect(screen.getByRole("button", { name: "Thought for a few seconds" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );

    rerender(<Thinking streaming />);
    const trigger = screen.getByRole("button", { name: "Thinking…" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Sidama").tagName).toBe("STRONG");

    act(() => vi.advanceTimersByTime(3200));
    rerender(<Thinking streaming={false} />);
    act(() => vi.advanceTimersByTime(1000));
    expect(trigger).toHaveAccessibleName("Thought for 3 seconds");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("stays open when the user opened it, and uses a given duration", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Thinking streaming duration={1} />);
    const trigger = screen.getByRole("button", { name: "Thinking…" });
    await user.click(trigger);
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    rerender(<Thinking streaming={false} duration={1} />);
    await new Promise((resolve) => setTimeout(resolve, 1100));
    expect(trigger).toHaveAccessibleName("Thought for 1 second");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
  });
});
