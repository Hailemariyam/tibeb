import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function FileUploaderPage() {
  return (
    <DocPage
      eyebrow="Forms"
      title="File uploader"
      description="A drop zone and file list for attaching documents, with checks for type, size and count, a clear reason for every rejected file, and progress per upload."
    >
      <ImportSection
        code={`import { FileUploader, getFileKey, type FileRejection } from "@tibeb-ui/forms";`}
      />
      <Section
        title="Uploading with progress"
        description="Drop files on the zone or press Browse files. Report progress and errors per file, keyed by getFileKey(file); this example simulates the upload, and a file named “blurry” fails."
      >
        <Example name="file-uploader/receipts" />
      </Section>
      <Section
        title="Files already attached"
        description="Pass files as value to show them in the list. A file at 100 shows Uploaded, one below 100 shows its progress bar, and an entry in fileErrors replaces both with the reason."
      >
        <Example name="file-uploader/attached" />
      </Section>
      <Section
        title="In a form"
        description="With multiple={false} a new file replaces the old one. React Hook Form focuses the browse button when the field has an error."
      >
        <Example name="file-uploader/form" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="FileUploader props"
          rows={[
            {
              name: "value / defaultValue / onValueChange",
              type: "File[]",
              description: "The files in the list.",
            },
            {
              name: "accept",
              type: "string",
              description:
                'Types, like the native attribute: "image/*,.pdf". Checked on drop as well.',
            },
            { name: "maxSize", type: "number", description: "Largest file, in bytes." },
            { name: "maxFiles", type: "number", description: "Most files in the list." },
            {
              name: "multiple",
              type: "boolean",
              default: "true",
              description: "With false, a new file replaces the current one.",
            },
            {
              name: "progress / fileErrors",
              type: "Record<string, number>  ·  Record<string, string>",
              description: "Upload state per file, keyed by getFileKey(file).",
            },
            {
              name: "onReject",
              type: "(rejections: FileRejection[]) => void",
              description: "Files that were not added, with a code and a message.",
            },
            {
              name: "hint",
              type: "ReactNode",
              description: "Requirements shown in the drop zone and read with the button.",
            },
            {
              name: "name",
              type: "string",
              description: "Submits the files with a native form, including dropped ones.",
            },
            {
              name: "disabled / invalid",
              type: "boolean",
              default: "false",
              description:
                "Disable the zone and every remove button; mark it invalid. Inside a Field these come from the Field.",
            },
            {
              name: "labels",
              type: "FileUploaderLabels",
              description:
                "Every text in the uploader, from the drop zone to the rejection messages, for translation.",
            },
            {
              name: "ref",
              type: "Ref<FileUploaderHandle>",
              description:
                "focus() moves focus to the browse button, as React Hook Form does on error.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "Dragging is optional: the browse button does everything a drop does, from the keyboard.",
          <>
            The button is named by the field label and its own text (“Trade license, Choose file”),
            and the hint, description and error are read with it.
          </>,
          <>
            Rejected files are listed in an alert that says how to fix each one, e.g. “setup.exe is
            not an accepted file type.” Tell people the limits up front with{" "}
            <InlineCode>hint</InlineCode>.
          </>,
          "Each file has a remove button named after the file. Removing one moves focus to the browse button.",
          "Progress bars are named after their file, with the percentage shown as text.",
        ]}
      />
    </DocPage>
  );
}
