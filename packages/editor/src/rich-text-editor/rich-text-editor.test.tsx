import { Field, FieldDescription, FieldError, FieldLabel } from "@tibeb-ui/ui";
import { act, render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import type { IAllProps } from "@tinymce/tinymce-react";
import { useEffect, useRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { countCharacters, countWords, htmlToText, RichTextEditor } from "../index.js";

// TinyMCE needs a real browser (it is covered by the docs end-to-end tests). Here a textarea
// stands in for it and records what RichTextEditor configures.
const mounts: IAllProps[] = [];

function FakeEditor(props: IAllProps) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const { onInit } = props;
  useEffect(() => {
    mounts.push(props);
    const area = ref.current;
    if (!area) return;
    const editor = { iframeElement: area, focus: () => area.focus() };
    // @ts-expect-error -- a partial editor is enough for what RichTextEditor uses.
    onInit?.({}, editor);
    // Record each mount once, like TinyMCE starting.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const init = props.init ?? {};
  return (
    <textarea
      ref={ref}
      id={props.id}
      aria-label={String(init.iframe_aria_text)}
      data-skin={String(init.skin)}
      data-content-css={String(init.content_css)}
      data-dir={String(init.directionality)}
      data-language={String(init.language)}
      data-toolbar={String(init.toolbar)}
      readOnly={props.readonly}
      disabled={props.disabled}
      value={props.value}
      onChange={(event) => props.onEditorChange?.(event.target.value, {} as never)}
    />
  );
}

vi.mock("./tinymce-bundle.js", () => ({ Editor: FakeEditor }));

/**
 * Finds the editor once RichTextEditor has described it. The description is written by an
 * effect after the frame mounts, so it can land a moment after the textbox appears.
 */
async function findDescribedEditor(name: string) {
  const editor = await screen.findByRole("textbox", { name });
  await waitFor(() => expect(editor).toHaveAttribute("aria-describedby"));
  return editor;
}

afterEach(() => {
  mounts.length = 0;
  document.documentElement.classList.remove("dark");
  document.documentElement.removeAttribute("dir");
  document.documentElement.removeAttribute("data-mode");
});

describe("RichTextEditor", () => {
  it("shows a skeleton, then an editor named and described by its Field", async () => {
    render(
      <Field required>
        <FieldLabel>Officer notes</FieldLabel>
        <RichTextEditor licenseKey="gpl" />
        <FieldDescription>Visible to the credit committee.</FieldDescription>
      </Field>,
    );
    expect(screen.getByText("Loading editor…")).toBeInTheDocument();

    const editor = await findDescribedEditor("Officer notes");
    const description = editor.getAttribute("aria-describedby") ?? "";
    expect(description).toContain(screen.getByText("Visible to the credit committee.").id);
    expect(document.getElementById(description.split(" ").at(-1) ?? "")).toHaveTextContent(
      "Press Alt+F10 to move to the toolbar",
    );
    expect(screen.queryByText("Loading editor…")).not.toBeInTheDocument();
  });

  it("uses your license and never loads TinyMCE from the cloud", async () => {
    render(<RichTextEditor licenseKey="gpl" label="Message" toolbar="minimal" />);
    await screen.findByRole("textbox", { name: "Message" });
    // The fake records its props in an effect, just after the textbox appears.
    await waitFor(() => expect(mounts).toHaveLength(1));
    expect(mounts[0]?.licenseKey).toBe("gpl");
    expect(mounts[0]?.tinymceScriptSrc).toEqual([]);
    expect(mounts[0]?.init?.toolbar).toBe(
      "bold italic underline | bullist numlist | link | removeformat",
    );
    expect(mounts[0]?.init?.plugins).toBe("autolink link lists wordcount");
    expect(mounts[0]?.init?.promotion).toBe(false);
  });

  it("reports the HTML and submits it with a form", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const onCountChange = vi.fn();
    render(
      <form aria-label="Note">
        <RichTextEditor
          licenseKey="gpl"
          label="Message"
          name="message"
          defaultValue="<p>Selam</p>"
          onValueChange={onValueChange}
          onCountChange={onCountChange}
        />
      </form>,
    );
    const editor = await screen.findByRole("textbox", { name: "Message" });
    await user.clear(editor);
    await user.type(editor, "<p>Hi</p>");
    expect(onValueChange).toHaveBeenLastCalledWith("<p>Hi</p>");
    expect(onCountChange).toHaveBeenLastCalledWith({ characters: 2, words: 1 });
    const form = screen.getByRole("form", { name: "Note" }) as HTMLFormElement;
    expect(new FormData(form).get("message")).toBe("<p>Hi</p>");
  });

  it("counts characters and marks the editor invalid past maxLength", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <RichTextEditor licenseKey="gpl" label="Summary" maxLength={10} defaultValue="<p>Loan</p>" />,
    );
    const editor = await findDescribedEditor("Summary");
    expect(screen.getByText("4 / 10 characters")).toBeInTheDocument();
    expect(editor.getAttribute("aria-describedby")).toContain(
      screen.getByText("4 / 10 characters").id,
    );

    await user.type(editor, " approved today");
    const root = container.querySelector("[data-slot='rich-text-editor']");
    expect(root).toHaveAttribute("data-invalid");
    expect(screen.getByRole("status")).toHaveTextContent("Over the 10-character limit.");
  });

  it("describes the editor with the Field error", async () => {
    render(
      <Field error="Add the reason for the decision.">
        <FieldLabel>Decision notes</FieldLabel>
        <RichTextEditor licenseKey="gpl" />
        <FieldError />
      </Field>,
    );
    const editor = await findDescribedEditor("Decision notes");
    expect(editor).toHaveAccessibleDescription(/Add the reason for the decision\. Press Alt\+F10/);
  });

  it("focuses the text when the Field label is clicked", async () => {
    const user = userEvent.setup();
    render(
      <Field>
        <FieldLabel>Reply</FieldLabel>
        <RichTextEditor licenseKey="gpl" />
      </Field>,
    );
    const editor = await screen.findByRole("textbox", { name: "Reply" });
    await user.click(screen.getByText("Reply"));
    expect(editor).toHaveFocus();
  });

  it("follows dark mode, restarting with the dark skin", async () => {
    render(<RichTextEditor licenseKey="gpl" label="Message" defaultValue="<p>Kept</p>" />);
    const editor = await screen.findByRole("textbox", { name: "Message" });
    expect(editor).toHaveAttribute("data-skin", "oxide");

    act(() => document.documentElement.classList.add("dark"));
    await waitFor(() =>
      expect(screen.getByRole("textbox", { name: "Message" })).toHaveAttribute(
        "data-skin",
        "oxide-dark",
      ),
    );
    const restarted = screen.getByRole("textbox", { name: "Message" });
    expect(restarted).toHaveAttribute("data-content-css", "dark");
    expect(restarted).toHaveValue("<p>Kept</p>");
    await waitFor(() => expect(mounts).toHaveLength(2));
  });

  it("restarts when the direction changes, writing right to left", async () => {
    render(<RichTextEditor licenseKey="gpl" label="ማስታወሻ" defaultValue="<p>Kept</p>" />);
    const editor = await screen.findByRole("textbox", { name: "ማስታወሻ" });
    expect(editor).toHaveAttribute("data-dir", "ltr");

    act(() => document.documentElement.setAttribute("dir", "rtl"));
    await waitFor(() =>
      expect(screen.getByRole("textbox", { name: "ማስታወሻ" })).toHaveAttribute("data-dir", "rtl"),
    );
    expect(screen.getByRole("textbox", { name: "ማስታወሻ" })).toHaveAttribute(
      "data-language",
      "en_rtl",
    );
    await waitFor(() => expect(mounts).toHaveLength(2));
    expect(screen.getByRole("textbox", { name: "ማስታወሻ" })).toHaveValue("<p>Kept</p>");
  });

  it("passes disabled and read-only through", async () => {
    const { rerender } = render(<RichTextEditor licenseKey="gpl" label="Message" disabled />);
    expect(await screen.findByRole("textbox", { name: "Message" })).toBeDisabled();
    rerender(<RichTextEditor licenseKey="gpl" label="Message" readOnly />);
    expect(screen.getByRole("textbox", { name: "Message" })).toHaveAttribute("readonly");
    expect(screen.getByRole("textbox", { name: "Message" }).getAttribute("aria-describedby")).toBe(
      null,
    );
  });
});

describe("text counts", () => {
  it("reads one line per block", () => {
    expect(htmlToText("<p>Selam</p><p>world &amp; you</p>")).toBe("Selam\nworld & you\n");
    expect(countWords(htmlToText("<p>Selam</p><p>world</p>"))).toBe(2);
  });

  it("counts Amharic words and graphemes", () => {
    expect(countWords("ሰላም ለዓለም")).toBe(2);
    expect(countWords("ሰላም፡ለዓለም")).toBe(2);
    expect(countCharacters("ሰላም")).toBe(3);
    expect(countCharacters("ok 👍🏽")).toBe(4);
    expect(countCharacters("a\nb")).toBe(2);
  });
});
