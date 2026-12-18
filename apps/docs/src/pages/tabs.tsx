import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function TabsPage() {
  return (
    <DocPage
      eyebrow="Navigation"
      title="Tabs"
      description="Switches between related panels in place, with line and segmented styles and vertical orientation."
    >
      <ImportSection
        code={`import { Tabs, TabsContent, TabsList, TabsTrigger } from "@tibeb-ui/navigation";`}
      />
      <Section
        title="Line"
        description="On narrow screens the tab list scrolls horizontally instead of wrapping."
      >
        <Example name="tabs/line" />
      </Section>
      <Section title="Segmented">
        <Example name="tabs/segmented" />
      </Section>
      <Section title="Vertical">
        <Example name="tabs/vertical" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="Tabs props"
          rows={[
            { name: "value", type: "string", description: "Controlled active tab." },
            { name: "defaultValue", type: "string", description: "Initial tab when uncontrolled." },
            {
              name: "onValueChange",
              type: "(value: string) => void",
              description: "Called when the active tab changes.",
            },
            {
              name: "variant",
              type: '"line" | "segmented"',
              default: '"line"',
              description: "Visual style.",
            },
            {
              name: "orientation",
              type: '"horizontal" | "vertical"',
              default: '"horizontal"',
              description: "Layout and arrow-key direction.",
            },
            {
              name: "activationMode",
              type: '"automatic" | "manual"',
              default: '"automatic"',
              description: "Manual requires Enter or Space to show a focused tab.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "Tabs, tab list and panels have the tab roles and are linked with aria-controls and aria-labelledby.",
          "Arrow keys move between tabs, Home and End jump to the ends, and Tab moves into the panel.",
          <>
            Name the list with <InlineCode>aria-label</InlineCode> when a page has several tab
            lists. Use links, not tabs, to move between pages.
          </>,
        ]}
      />
    </DocPage>
  );
}
