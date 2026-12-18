import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function AspectRatioPage() {
  return (
    <DocPage
      eyebrow="Layout"
      title="Aspect ratio"
      description="Reserves space for media at a fixed ratio, so the layout does not shift while it loads."
    >
      <ImportSection code={`import { AspectRatio } from "@tibeb-ui/ui";`} />
      <Section title="Example">
        <Example name="aspect-ratio/basic" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="AspectRatio props"
          rows={[
            {
              name: "ratio",
              type: "number",
              default: "1",
              description: "Width divided by height, e.g. 16 / 9.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={["Images inside still need alt text; the wrapper adds no semantics."]}
      />
    </DocPage>
  );
}
