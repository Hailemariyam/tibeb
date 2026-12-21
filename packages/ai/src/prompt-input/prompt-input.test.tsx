import { fireEvent, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { Field, FieldLabel } from "@tibeb-ui/ui";
import { describe, expect, it, vi } from "vitest";
import {
  PromptInput,
  PromptInputAttachButton,
  PromptInputAttachments,
  PromptInputCounter,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  type PromptInputProps,
} from "./prompt-input.js";

function Composer(props: Partial<PromptInputProps>) {
  return (
    <PromptInput onSubmit={() => {}} {...props}>
      <PromptInputAttachments />
      <PromptInputTextarea />
      <PromptInputToolbar>
        <PromptInputAttachButton />
        <PromptInputCounter />
        <PromptInputSubmit />
      </PromptInputToolbar>
    </PromptInput>
  );
}

describe("PromptInput", () => {
  it("sends with Enter, adds a line with Shift+Enter, and clears after sending", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<Composer onSubmit={onSubmit} />);
    const textarea = screen.getByRole("textbox", { name: "Message" });
    const send = screen.getByRole("button", { name: "Send message" });
    expect(send).toBeDisabled();

    await user.type(textarea, "Price of Guji G1?{Shift>}{Enter}{/Shift}In birr");
    expect(textarea).toHaveValue("Price of Guji G1?\nIn birr");
    expect(send).toBeEnabled();
    await user.keyboard("{Enter}");
    expect(onSubmit).toHaveBeenCalledWith(
      { text: "Price of Guji G1?\nIn birr", attachments: [] },
      expect.anything(),
    );
    expect(textarea).toHaveValue("");
  });

  it("does not send while an input method is composing", () => {
    const onSubmit = vi.fn();
    render(<Composer onSubmit={onSubmit} defaultValue="ሰላ" />);
    const textarea = screen.getByRole("textbox", { name: "Message" });
    fireEvent.keyDown(textarea, { key: "Enter", isComposing: true });
    fireEvent.keyDown(textarea, { key: "Enter", keyCode: 229 });
    expect(onSubmit).not.toHaveBeenCalled();
    expect(textarea).toHaveValue("ሰላ");
  });

  it("turns the send button into stop while streaming and retry on error", async () => {
    const user = userEvent.setup();
    const onStop = vi.fn();
    const onRetry = vi.fn();
    const onSubmit = vi.fn();
    const { rerender } = render(
      <Composer status="streaming" onStop={onStop} onSubmit={onSubmit} defaultValue="More?" />,
    );
    const button = screen.getByRole("button", { name: "Stop" });
    await user.click(button);
    expect(onStop).toHaveBeenCalledTimes(1);
    await user.type(screen.getByRole("textbox"), "{Enter}");
    expect(onSubmit).not.toHaveBeenCalled();

    rerender(<Composer status="error" onRetry={onRetry} onSubmit={onSubmit} value="" />);
    await user.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Retry" })).toBe(button);
  });

  it("marks text over the limit invalid and blocks sending", async () => {
    const user = userEvent.setup();
    render(<Composer maxLength={10} />);
    const textarea = screen.getByRole("textbox", { name: "Message" });
    expect(textarea).toHaveAccessibleDescription("Up to 10 characters.");
    await user.type(textarea, "Yirgacheffe G1");
    expect(textarea).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("14 / 10")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Send message" })).toBeDisabled();
  });

  it("attaches files as removable chips and sends them", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const { container } = render(<Composer onSubmit={onSubmit} />);
    const input = container.querySelector<HTMLInputElement>("input[type=file]");
    if (!input) throw new Error("no file input");
    const contract = new File(["x".repeat(2048)], "contract.pdf", { type: "application/pdf" });
    const photo = new File(["y"], "beans.jpg", { type: "image/jpeg" });
    fireEvent.change(input, { target: { files: [contract, photo] } });

    const list = screen.getByRole("list", { name: "Attachments" });
    expect(list).toHaveTextContent("contract.pdf");
    expect(list).toHaveTextContent("2 KB");
    await user.click(screen.getByRole("button", { name: "Remove beans.jpg" }));
    expect(list).not.toHaveTextContent("beans.jpg");
    expect(screen.getByRole("textbox", { name: "Message" })).toHaveFocus();

    await user.click(screen.getByRole("button", { name: "Send message" }));
    expect(onSubmit.mock.calls[0]?.[0].attachments).toEqual([
      expect.objectContaining({ name: "contract.pdf", file: contract }),
    ]);
    expect(screen.queryByRole("list", { name: "Attachments" })).not.toBeInTheDocument();
  });

  it("takes its label from a Field", () => {
    render(
      <Field>
        <FieldLabel>Ask the export desk</FieldLabel>
        <PromptInput onSubmit={() => {}}>
          <PromptInputTextarea />
        </PromptInput>
      </Field>,
    );
    expect(screen.getByRole("textbox", { name: "Ask the export desk" })).toBeInTheDocument();
  });
});
