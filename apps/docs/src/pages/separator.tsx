import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function SeparatorPage() {
  return (
    <DocPage
      eyebrow="Layout"
      title="Separator"
      description="A thin horizontal or vertical divider, also used as a divider between groups of content."
    >
      <ImportSection code={`import { Separator } from "@tibeb-ui/ui";`} />
      <Section title="Example">
        <Example name="separator/basic" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="Separator props"
          rows={[
            {
              name: "orientation",
              type: '"horizontal" | "vertical"',
              default: '"horizontal"',
              description: "Vertical separators stretch to the height of their flex container.",
            },
            {
              name: "decorative",
              type: "boolean",
              default: "true",
              description:
                "Hide from assistive technology. Set false when it divides meaningful sections.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "Decorative separators have role=none. Semantic ones have role=separator and aria-orientation.",
        ]}
      />
    </DocPage>
  );
}
