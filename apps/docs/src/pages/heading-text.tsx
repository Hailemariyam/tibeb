import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function HeadingTextPage() {
  return (
    <DocPage
      eyebrow="Data display"
      title="Heading, Text & Prose"
      description="Typography components that keep the document outline and the visual scale independent, and Prose for long-form content you don't write element by element."
    >
      <ImportSection code={`import { Heading, Prose, Text } from "@tibeb-ui/ui";`} />
      <Section title="Example">
        <Example name="typography/basic" />
      </Section>
      <Section
        title="Prose"
        description="Styles an article, a CMS page or Markdown output: headings, lists, quotes, code, tables and links. Lines stay under 70 characters, and headings leave room for a sticky header when linked to. Sizes: sm, md and lg."
      >
        <Example name="typography/prose" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="Heading props"
          rows={[
            {
              name: "level",
              type: "1 | 2 | 3 | 4 | 5 | 6",
              default: "2",
              description: "Renders h1 to h6 for the document outline.",
            },
            {
              name: "size",
              type: '"xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl"',
              description: "Visual size. Defaults to a size that matches the level.",
            },
            {
              name: "asChild",
              type: "boolean",
              default: "false",
              description: "Style another element.",
            },
          ]}
        />
        <PropsTable
          caption="Text props"
          rows={[
            {
              name: "size",
              type: '"xs" | "sm" | "md" | "lg"',
              default: '"md"',
              description: "Font size.",
            },
            {
              name: "tone",
              type: '"default" | "muted" | "destructive" | "inherit"',
              default: '"default"',
              description: "Text color. All tones meet AA contrast on the page.",
            },
            {
              name: "weight",
              type: '"normal" | "medium" | "semibold"',
              description: "Font weight.",
            },
            {
              name: "asChild",
              type: "boolean",
              default: "false",
              description: "Apply the styles to a span, label or other element.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "Choose level from the page structure (no skipped levels), then size from the design.",
          "Headings use the theme heading font, weight and tracking.",
          "Prose styles content but can't fix its structure: the content still needs a sensible heading order and link text.",
        ]}
      />
    </DocPage>
  );
}
