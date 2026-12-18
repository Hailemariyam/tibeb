import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function EmptyStatePage() {
  return (
    <DocPage
      eyebrow="Feedback"
      title="Empty state"
      description="What to show when there is nothing to show: before the first item, after a search with no results, or when everything is done. Say why it's empty and offer the next step."
    >
      <ImportSection code={`import { EmptyState } from "@tibeb-ui/feedback";`} />
      <Section
        title="Variants"
        description="Dashed for an area people are meant to fill; plain for results and finished lists. Small fits panels and cards."
      >
        <Example name="empty-state/variants" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="EmptyState props"
          rows={[
            { name: "title", type: "ReactNode", description: "What's empty, as a heading." },
            { name: "description", type: "ReactNode", description: "Why, and what to do." },
            { name: "icon", type: "ReactNode", description: "Decorative." },
            { name: "actions", type: "ReactNode", description: "The next steps." },
            {
              name: "level",
              type: "2 | 3 | 4",
              default: "2",
              description: "The title's heading level, to fit the page outline.",
            },
            {
              name: "variant",
              type: '"plain" | "dashed"',
              default: '"plain"',
              description: "A dashed outline marks an area to fill.",
            },
            { name: "size", type: '"sm" | "md"', default: '"md"', description: "Spacing." },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "The title is a heading, so people navigating by headings find the empty area.",
          "When results empty out after a search, announce the count in a status message too; the empty state itself is not a live region.",
        ]}
      />
    </DocPage>
  );
}
