import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function CodeBlockPage() {
  return (
    <DocPage
      eyebrow="Data display"
      title="Code block"
      description="Highlighted, copyable source code with an optional file name, line numbers, marked lines and wrapping. Colors ship with the stylesheet and pass AA in light and dark mode."
    >
      <ImportSection code={`import { CodeBlock, CodeBlockGroup } from "@tibeb-ui/data-display";`} />
      <Section
        title="File with marked lines"
        description="filename adds a header bar, showLineNumbers numbers the lines, and highlightLines marks lines counted from 1. The copy button copies the code without the numbers."
      >
        <Example name="code-block/demo" />
      </Section>
      <Section
        title="Package managers"
        description="CodeBlockGroup shows several snippets in one frame with tabs. Arrow keys switch tabs, and the copy button copies the one that is shown."
      >
        <Example name="code-block/group" />
      </Section>
      <Section
        title="Several files"
        description="Each tab picks its own language. Options such as showLineNumbers apply to every tab."
      >
        <Example name="code-block/files" />
      </Section>
      <Section
        title="Long lines and long files"
        description="Long lines scroll sideways unless wrap is on. maxHeight caps the height (24rem by default); taller code scrolls inside a focusable region named after the file."
      >
        <Example name="code-block/wrap" />
      </Section>
      <Section
        title="Languages"
        description="tsx, ts, jsx, js, json, css, html, bash (or shell) and text. Without a filename, the copy button floats in the corner."
      >
        <Example name="code-block/languages" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="CodeBlock props"
          rows={[
            {
              name: "code",
              type: "string",
              description: "The source. Trailing blank lines are dropped.",
            },
            {
              name: "language",
              type: '"tsx" | "ts" | "jsx" | "js" | "json" | "css" | "html" | "bash" | "shell" | "text"',
              default: '"tsx"',
              description:
                'The grammar used for highlighting. toCodeBlockLanguage() maps fence names such as "sh" or "typescript".',
            },
            {
              name: "filename",
              type: "ReactNode",
              description:
                "Shown in a header bar with the copy button. Also names the scroll region when it is text.",
            },
            {
              name: "showLineNumbers",
              type: "boolean",
              default: "false",
              description:
                "Number the lines. Numbers are hidden from screen readers and not selected.",
            },
            {
              name: "highlightLines",
              type: "number[]",
              description: "Lines to mark, counted from 1, with a bar at the start of the line.",
            },
            {
              name: "wrap",
              type: "boolean",
              default: "false",
              description: "Wrap long lines instead of scrolling sideways.",
            },
            {
              name: "maxHeight",
              type: "number | string",
              default: '"24rem"',
              description: 'The tallest the code gets before it scrolls. Pass "none" for no limit.',
            },
            {
              name: "label",
              type: "string",
              default: "filename or language",
              description: "Accessible name of the region when the code scrolls.",
            },
            {
              name: "copyable / onCopy",
              type: "boolean · (code) => void",
              default: "true",
              description: "Show the copy button; called after a successful copy.",
            },
            {
              name: "labels",
              type: "{ copy?; copied?; copiedAnnouncement?; copyFailed? }",
              description: "Replace the button names and announcements, for example in Amharic.",
            },
          ]}
        />
        <PropsTable
          caption="CodeBlockGroup props"
          rows={[
            {
              name: "items",
              type: "{ value; label; code; language? }[]",
              description: "One tab per snippet.",
            },
            {
              name: "label",
              type: "string",
              description: 'Names the tab list, such as "Package manager".',
            },
            {
              name: "value / defaultValue / onValueChange",
              type: "string",
              default: "first item",
              description: "The shown tab, controlled or not.",
            },
            {
              name: "showLineNumbers / highlightLines / wrap / maxHeight",
              type: "as on CodeBlock",
              description: "Apply to every tab.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "Highlighting is rendered as React text, so the code is always escaped. No HTML string is parsed.",
          'The copy button is named "Copy code" and becomes "Copied" for two seconds; a polite status message confirms the copy for screen readers.',
          "When the code is taller or wider than its box, the scroll area becomes a focusable region named after the file or language, so keyboard users can scroll it with the arrow keys. Short snippets add no tab stop.",
          "Line numbers are hidden from screen readers and left out of selections. Marked lines have a bar at the start, so they stay visible in forced-colors mode.",
          "Syntax colors meet 4.5:1 on the code surface and on marked lines in every preset, in light and dark mode. Override the --sh-* variables to restyle them.",
          "Code is always laid out left to right, also on a right-to-left page.",
          "CodeBlockGroup follows the ARIA tabs pattern: arrow keys, Home and End move between tabs, and the shown code is the tab panel.",
        ]}
      />
    </DocPage>
  );
}
