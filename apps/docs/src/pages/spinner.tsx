import { CodeBlock, InlineCode } from "../components/code-block.js";
import { DocPage, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function SpinnerPage() {
  return (
    <DocPage
      eyebrow="Feedback"
      title="Spinner"
      description="An indeterminate loading indicator that inherits the current text color."
    >
      <Section title="Import">
        <CodeBlock label="Import" code={`import { Spinner } from "@tibeb-ui/ui";`} />
      </Section>
      <Section title="Sizes">
        <Example name="spinner/sizes" />
      </Section>
      <Section title="With a label">
        <Example name="spinner/inline" />
      </Section>
      <Section title="Props" description="Also accepts every native span attribute.">
        <PropsTable
          caption="Spinner props"
          rows={[
            {
              name: "size",
              type: '"xs" | "sm" | "md" | "lg" | "xl"',
              default: '"md"',
              description: "Icon size.",
            },
            {
              name: "label",
              type: "string",
              default: '"Loading"',
              description: "Text announced to screen readers.",
            },
            {
              name: "decorative",
              type: "boolean",
              default: "false",
              description:
                "Hide from assistive technology when the surrounding UI already announces loading.",
            },
          ]}
        />
      </Section>
      <Section title="Accessibility">
        <ul className="max-w-content list-disc space-y-2 ps-6">
          <li>
            Renders <InlineCode>role="status"</InlineCode> with a visually hidden label.
          </li>
          <li>Spins more slowly when the user prefers reduced motion.</li>
        </ul>
      </Section>
    </DocPage>
  );
}
