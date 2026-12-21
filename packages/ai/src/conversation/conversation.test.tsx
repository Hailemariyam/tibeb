import { fireEvent, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Conversation, ConversationEmpty } from "./conversation.js";

/** jsdom has no layout, so give the log a fixed scroll geometry. */
function layout(log: HTMLElement, { scrollTop }: { scrollTop: number }) {
  Object.defineProperty(log, "scrollHeight", { configurable: true, value: 1000 });
  Object.defineProperty(log, "clientHeight", { configurable: true, value: 400 });
  log.scrollTop = scrollTop;
}

describe("Conversation", () => {
  it("is a named, focusable polite log that is busy while a reply streams", () => {
    const { rerender } = render(
      <Conversation
        aria-label="Chat with the export desk"
        className="h-96"
        contentClassName="gap-8"
      >
        <p>Selam!</p>
      </Conversation>,
    );
    const log = screen.getByRole("log", { name: "Chat with the export desk" });
    expect(log).toHaveAttribute("aria-live", "polite");
    expect(log).toHaveAttribute("aria-relevant", "additions");
    expect(log).toHaveAttribute("tabindex", "0");
    expect(log).not.toHaveAttribute("aria-busy");
    expect(log.parentElement).toHaveClass("h-96");
    expect(log.parentElement).toHaveAttribute("data-slot", "conversation");
    expect(screen.getByText("Selam!").parentElement).toHaveClass("gap-8");

    rerender(
      <Conversation aria-label="Chat with the export desk" busy>
        <p>Selam!</p>
      </Conversation>,
    );
    expect(log).toHaveAttribute("aria-busy", "true");
  });

  it("offers a scroll-to-latest button after scrolling up, and returns focus to the log", async () => {
    const user = userEvent.setup();
    render(
      <Conversation aria-label="Chat">
        <p>First message</p>
      </Conversation>,
    );
    const log = screen.getByRole("log", { name: "Chat" });
    const scrollTo = vi.fn();
    log.scrollTo = scrollTo as unknown as typeof log.scrollTo;
    expect(screen.queryByRole("button", { name: "Scroll to latest" })).not.toBeInTheDocument();

    layout(log, { scrollTop: 100 });
    fireEvent.wheel(log, { deltaY: -120 });
    fireEvent.scroll(log);
    const button = screen.getByRole("button", { name: "Scroll to latest" });

    await user.click(button);
    expect(scrollTo).toHaveBeenCalledWith(expect.objectContaining({ top: 1000 }));
    expect(log).toHaveFocus();

    layout(log, { scrollTop: 600 });
    fireEvent.scroll(log);
    expect(screen.queryByRole("button", { name: "Scroll to latest" })).not.toBeInTheDocument();
  });

  it("shows an empty state with a title, description and suggestions", () => {
    render(
      <Conversation aria-label="Chat">
        <ConversationEmpty title="Ask about your lots" description="Prices, grades and shipping.">
          <button type="button">Price of Guji G1?</button>
        </ConversationEmpty>
      </Conversation>,
    );
    expect(screen.getByText("Ask about your lots")).toBeInTheDocument();
    expect(screen.getByText("Prices, grades and shipping.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Price of Guji G1?" }).parentElement).toHaveAttribute(
      "data-slot",
      "conversation-empty",
    );
  });
});
