import { InlineCode } from "../components/code-block.js";
import {
  AccessibilityNotes,
  DocPage,
  ImportSection,
  Prose,
  Section,
} from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function RichTextEditorPage() {
  return (
    <DocPage
      eyebrow="Forms"
      title="Rich text editor"
      description="Formatted text, lists, links and tables, edited in a self-hosted TinyMCE that follows the TIBEB theme in light and dark mode and joins Field and native forms."
    >
      <ImportSection code={`import { RichTextEditor } from "@tibeb-ui/editor";`} />
      <Section title="License">
        <Prose>
          <p>
            TinyMCE is free under the GNU GPL v2 or later, or under a commercial license from Tiny.
            The <InlineCode>licenseKey</InlineCode> prop is required so each application states its
            choice: pass <InlineCode>"gpl"</InlineCode> only if the application that ships the
            editor can be distributed under the GPL; otherwise pass the key of your commercial
            license. TIBEB itself does not choose for you.
          </p>
          <p>
            The editor never loads anything from Tiny Cloud. TinyMCE, its skins and its plugins are
            bundled with your app as one chunk (about 520 KB compressed) that downloads the first
            time an editor renders, with a skeleton in the meantime.
          </p>
        </Prose>
      </Section>
      <Section
        title="In a form"
        description="Inside a Field the label names the editor and the description and error describe it. name submits the HTML with the form. maxLength shows a counter and marks the editor invalid past the limit without blocking typing, so pasted text is never cut silently; check the limit on submit."
      >
        <Example name="rich-text-editor/credit-memo" />
      </Section>
      <Section
        title="Toolbars and read-only"
        description="toolbar takes a layout (minimal, standard or full) or any TinyMCE toolbar string. readOnly shows the content with the toolbar disabled."
      >
        <Example name="rich-text-editor/toolbars" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="RichTextEditor props"
          rows={[
            {
              name: "licenseKey",
              type: "string",
              description: 'Required. "gpl" for the GPL, or your commercial TinyMCE key.',
            },
            {
              name: "value / defaultValue",
              type: "string",
              description: "The content as HTML.",
            },
            {
              name: "onValueChange",
              type: "(html: string) => void",
              description: "Called with the HTML as the user edits.",
            },
            {
              name: "name",
              type: "string",
              description: "Submits the HTML with a native form in a hidden input.",
            },
            {
              name: "toolbar",
              type: '"minimal" | "standard" | "full" | string',
              default: '"standard"',
              description: "A layout, or a TinyMCE toolbar string.",
            },
            {
              name: "plugins",
              type: "string",
              description: "TinyMCE plugins. Defaults to those the toolbar layout needs.",
            },
            {
              name: "maxLength",
              type: "number",
              description: "Shows a character counter and marks the editor invalid past it.",
            },
            {
              name: "onCountChange",
              type: "({ characters, words }) => void",
              description: "Counts as the user edits. Words are counted in any script.",
            },
            {
              name: "height",
              type: "number",
              default: "320",
              description: "Height in pixels, toolbar included.",
            },
            {
              name: "resizable",
              type: "boolean",
              default: "true",
              description: "Lets the user drag the bottom edge to make the editor taller.",
            },
            {
              name: "label",
              type: "string",
              description: "Accessible name when there is no Field label.",
            },
            {
              name: "placeholder",
              type: "string",
              description: "Shown in the empty editor. Keep a visible label as well.",
            },
            {
              name: "invalid / disabled / readOnly",
              type: "boolean",
              description: "States. Inside a Field, invalid and disabled come from the Field.",
            },
            {
              name: "onBlur / onReady",
              type: "() => void / (editor) => void",
              description: "Focus left the editor; the TinyMCE editor is ready.",
            },
            {
              name: "init",
              type: "TinyMCE options",
              description: "Extra TinyMCE options. They override TIBEB's, so use them sparingly.",
            },
            {
              name: "labels",
              type: "Partial<RichTextEditorLabels>",
              description: "Hint, counter, loading and error text, for translation.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "The editing area is named by the Field label (or label) and described by the Field's description, error and the character counter.",
          "Alt+F10 moves to the toolbar, the arrow keys move along it, and Escape returns to the text. A visually hidden hint says so.",
          "Going over maxLength is announced once, politely, and the counter turns destructive with its text, not only its color.",
          "Theme changes restart the editor with the new colors and keep the content.",
          "Right to left (DirectionProvider, DirectionScope or <html dir>), the text is written right to left and the toolbar and menus are mirrored.",
          <>
            The HTML comes from the user. Sanitize it on the server before you show it to others,
            for example with an allow-list of tags; do not rely on the editor for that.
          </>,
        ]}
      />
    </DocPage>
  );
}
