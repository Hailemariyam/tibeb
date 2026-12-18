import { CodeBlock } from "../components/code-block.js";
import { DocPage, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function BadgePage() {
  return (
    <DocPage
      eyebrow="Data display"
      title="Badge"
      description="A compact label for status, category or count. Eight tones in solid, soft and outline appearances."
    >
      <Section title="Import">
        <CodeBlock label="Import" code={`import { Badge } from "@tibeb-ui/ui";`} />
      </Section>
      <Section title="Tones">
        <Example name="badge/tones" />
      </Section>
      <Section
        title="Appearances"
        description="Soft badges use the derived soft and emphasis colors, so text keeps AA contrast on the tinted fill."
      >
        <Example name="badge/appearances" />
      </Section>
      <Section title="With icons">
        <Example name="badge/with-icon" />
      </Section>
      <Section title="Props" description="Also accepts every native span attribute.">
        <PropsTable
          caption="Badge props"
          rows={[
            {
              name: "tone",
              type: '"neutral" | "primary" | "secondary" | "accent" | "success" | "warning" | "destructive" | "info"',
              default: '"neutral"',
              description: "Semantic color.",
            },
            {
              name: "appearance",
              type: '"solid" | "soft" | "outline"',
              default: '"soft"',
              description: "Fill style.",
            },
            {
              name: "size",
              type: '"sm" | "md" | "lg"',
              default: '"md"',
              description: "Height and text size.",
            },
            {
              name: "asChild",
              type: "boolean",
              default: "false",
              description: "Render the child element, for example a link, with badge styling.",
            },
          ]}
        />
      </Section>
      <Section title="Accessibility">
        <ul className="max-w-content list-disc space-y-2 ps-6">
          <li>
            Color reinforces meaning but never carries it alone: always state the status in text.
          </li>
          <li>Mark decorative icons with aria-hidden.</li>
        </ul>
      </Section>
    </DocPage>
  );
}
