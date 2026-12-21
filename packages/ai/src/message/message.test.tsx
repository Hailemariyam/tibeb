import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { ThumbsUp } from "lucide-react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import {
  Message,
  MessageAction,
  MessageActions,
  MessageContent,
  MessageCopyAction,
} from "./message.js";

describe("Message", () => {
  it("shows user messages as a bubble at the end and says who is speaking", () => {
    render(
      <>
        <Message from="user" data-testid="user" avatar={<span>HA</span>}>
          <MessageContent>How many bags of Guji are left?</MessageContent>
        </Message>
        <Message from="assistant" name="Buna Desk" data-testid="assistant">
          <MessageContent>312 bags.</MessageContent>
        </Message>
      </>,
    );
    const user = screen.getByTestId("user");
    expect(user).toHaveAttribute("data-slot", "message");
    expect(user).toHaveAttribute("data-from", "user");
    expect(user).toHaveClass("flex-row-reverse");
    expect(user).toHaveTextContent(/^HAYou: How many bags of Guji are left\?$/);
    expect(screen.getByText("How many bags of Guji are left?")).toHaveClass("rounded-2xl");
    expect(screen.getByText("HA").parentElement).toHaveAttribute("aria-hidden", "true");

    const assistant = screen.getByTestId("assistant");
    expect(assistant).toHaveTextContent(/^Buna Desk: 312 bags\.$/);
    expect(screen.getByText("312 bags.")).not.toHaveClass("rounded-2xl");
  });

  it("has named actions with pressed state for feedback", async () => {
    const user = userEvent.setup();
    function Feedback() {
      const [liked, setLiked] = useState(false);
      return (
        <Message from="assistant">
          <MessageContent>Done.</MessageContent>
          <MessageActions>
            <MessageAction label="Good response" pressed={liked} onClick={() => setLiked(!liked)}>
              <ThumbsUp />
            </MessageAction>
          </MessageActions>
        </Message>
      );
    }
    render(<Feedback />);
    expect(screen.getByRole("group", { name: "Message actions" })).toBeInTheDocument();
    const like = screen.getByRole("button", { name: "Good response" });
    expect(like).toHaveAttribute("aria-pressed", "false");
    await user.click(like);
    expect(like).toHaveAttribute("aria-pressed", "true");
    expect(like).toHaveAttribute("data-slot", "message-action");
  });

  it("copies the message and announces it", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    render(
      <Message from="assistant">
        <MessageActions>
          <MessageCopyAction text="**312** bags" />
        </MessageActions>
      </Message>,
    );
    await user.click(screen.getByRole("button", { name: "Copy" }));
    expect(writeText).toHaveBeenCalledWith("**312** bags");
    expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Copied");
  });
});
