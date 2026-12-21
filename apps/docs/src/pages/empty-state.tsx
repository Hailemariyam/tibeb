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
        title="First run"
        description="Before the first item, explain what will appear here and offer the ways to start. The dashed outline marks an area people are meant to fill."
      >
        <Example name="empty-state/first-run" />
      </Section>
      <Section
        title="No results"
        description="Repeat the search in the title, suggest another way to find it, and offer to clear the search. A status message announces the count."
      >
        <Example name="empty-state/no-results" />
      </Section>
      <Section
        title="In a card"
        description="size=sm fits panels and cards. Set level so the title fits the page's heading outline."
      >
        <Example name="empty-state/variants" />
      </Section>
      <Section title="Props" description="Also accepts every native div attribute.">
        <PropsTable
          caption="EmptyState props"
          rows={[
            {
              name: "title",
              type: "ReactNode",
              description: "What's empty, as a heading. Required.",
            },
            {
              name: "description",
              type: "ReactNode",
              description: "Why it's empty and what to do. Links inside it are fine.",
            },
            {
              name: "icon",
              type: "ReactNode",
              description:
                "A decorative icon in a tile above the title, hidden from screen readers.",
            },
            {
              name: "actions",
              type: "ReactNode",
              description: "Buttons or links for the next steps, centered and wrapping.",
            },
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
            {
              name: "size",
              type: '"sm" | "md"',
              default: '"md"',
              description: "Padding, icon and title size. Small fits panels and cards.",
            },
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
