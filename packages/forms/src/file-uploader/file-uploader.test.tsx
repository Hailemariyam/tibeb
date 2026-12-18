import { SoundProvider } from "@tibeb-ui/sound";
import { Field, FieldError, FieldLabel } from "@tibeb-ui/ui";
import { fireEvent, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { acceptsFile, FileUploader, getFileKey } from "./file-uploader.js";

function makeFile(name: string, type: string, size = 1024) {
  return new File([new Uint8Array(size)], name, { type, lastModified: 1_767_225_600_000 });
}

const receipt = makeFile("receipt-0412.pdf", "application/pdf", 240 * 1024);
const photo = makeFile("storefront.jpg", "image/jpeg", 1.5 * 1024 * 1024);
const script = makeFile("setup.exe", "application/x-msdownload");

function fileInput() {
  return document.querySelector<HTMLInputElement>("input[type=file]") as HTMLInputElement;
}

describe("acceptsFile", () => {
  it("matches extensions, MIME types and wildcards", () => {
    expect(acceptsFile(receipt, ".pdf")).toBe(true);
    expect(acceptsFile(photo, "image/*")).toBe(true);
    expect(acceptsFile(photo, "image/png, application/pdf")).toBe(false);
    expect(acceptsFile(makeFile("SCAN.PDF", ""), ".pdf")).toBe(true);
    expect(acceptsFile(script, "")).toBe(true);
  });
});

describe("FileUploader", () => {
  it("names the browse button with the label and reads the hint and error", () => {
    render(
      <Field error="Attach at least one receipt">
        <FieldLabel>Receipts</FieldLabel>
        <FileUploader hint="PDF or image, up to 5 MB" />
        <FieldError />
      </Field>,
    );
    const button = screen.getByRole("button", { name: "Receipts Browse files" });
    expect(button).toHaveAccessibleDescription(
      "PDF or image, up to 5 MB Attach at least one receipt",
    );
    expect(fileInput()).toHaveAttribute("tabindex", "-1");
    expect(document.querySelector("[data-slot=file-dropzone]")).toHaveAttribute("data-invalid");
  });

  it("adds chosen files and lists them with their size", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<FileUploader accept="image/*,.pdf" onValueChange={onValueChange} />);
    await user.upload(fileInput(), [receipt, photo]);
    expect(onValueChange).toHaveBeenLastCalledWith([receipt, photo]);
    const list = screen.getByRole("list", { name: "Selected files" });
    expect(list).toHaveTextContent("receipt-0412.pdf");
    expect(list).toHaveTextContent("240 kB");
    expect(list).toHaveTextContent("1.5 MB");
  });

  it("explains rejected files and plays the error sound", () => {
    const onReject = vi.fn();
    const engine = { play: vi.fn(), setVolume: vi.fn(), setSounds: vi.fn(), supported: true };
    render(
      <SoundProvider engine={engine} storageKey={null}>
        <FileUploader
          accept="image/*,.pdf"
          maxSize={1024 * 1024}
          maxFiles={1}
          onReject={onReject}
        />
      </SoundProvider>,
    );
    const zone = document.querySelector("[data-slot=file-dropzone]") as HTMLElement;
    const other = makeFile("invoice.pdf", "application/pdf");
    fireEvent.drop(zone, { dataTransfer: { files: [script, photo, receipt, other] } });

    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("setup.exe is not an accepted file type.");
    expect(alert).toHaveTextContent("storefront.jpg is 1.5 MB. Choose a file up to 1 MB.");
    expect(alert).toHaveTextContent("invoice.pdf was not added: you can add up to 1 file.");
    expect(
      onReject.mock.calls[0]?.[0].map((rejection: { code: string }) => rejection.code),
    ).toEqual(["file-invalid-type", "file-too-large", "too-many-files"]);
    expect(screen.getByRole("list", { name: "Selected files" })).toHaveTextContent(
      "receipt-0412.pdf",
    );
    expect(engine.play).toHaveBeenLastCalledWith("error");
  });

  it("highlights the zone while dragging and ignores duplicates", () => {
    const onValueChange = vi.fn();
    render(<FileUploader defaultValue={[receipt]} onValueChange={onValueChange} />);
    const zone = document.querySelector("[data-slot=file-dropzone]") as HTMLElement;
    fireEvent.dragEnter(zone, { dataTransfer: { files: [] } });
    expect(zone).toHaveAttribute("data-dragging");
    expect(zone).toHaveTextContent("Drop to add");
    fireEvent.drop(zone, { dataTransfer: { files: [receipt] } });
    expect(zone).not.toHaveAttribute("data-dragging");
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("replaces the file when multiple is false", async () => {
    const user = userEvent.setup();
    render(<FileUploader multiple={false} defaultValue={[receipt]} />);
    expect(fileInput()).not.toHaveAttribute("multiple");
    await user.upload(fileInput(), photo);
    const list = screen.getByRole("list", { name: "Selected files" });
    expect(list).toHaveTextContent("storefront.jpg");
    expect(list).not.toHaveTextContent("receipt-0412.pdf");
  });

  it("shows upload progress, completion and errors per file", () => {
    const failed = makeFile("bank-statement.pdf", "application/pdf");
    render(
      <FileUploader
        defaultValue={[receipt, photo, failed]}
        progress={{ [getFileKey(receipt)]: 45, [getFileKey(photo)]: 100 }}
        fileErrors={{ [getFileKey(failed)]: "Upload failed. Try again." }}
      />,
    );
    expect(screen.getByRole("progressbar", { name: "Uploading receipt-0412.pdf" })).toHaveAttribute(
      "aria-valuenow",
      "45",
    );
    expect(screen.getByText("45%")).toBeInTheDocument();
    expect(screen.getByText("Uploaded")).toBeInTheDocument();
    expect(screen.getByText("Upload failed. Try again.")).toBeInTheDocument();
  });

  it("removes a file and moves focus to the browse button", async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [files, setFiles] = useState([receipt, photo]);
      return <FileUploader value={files} onValueChange={setFiles} />;
    }
    render(<Controlled />);
    await user.click(screen.getByRole("button", { name: "Remove receipt-0412.pdf" }));
    expect(screen.queryByText("receipt-0412.pdf")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Browse files" })).toHaveFocus();
  });

  it("does nothing when disabled", () => {
    const onValueChange = vi.fn();
    render(<FileUploader disabled onValueChange={onValueChange} />);
    expect(screen.getByRole("button", { name: "Browse files" })).toBeDisabled();
    const zone = document.querySelector("[data-slot=file-dropzone]") as HTMLElement;
    fireEvent.drop(zone, { dataTransfer: { files: [receipt] } });
    expect(onValueChange).not.toHaveBeenCalled();
  });
});
