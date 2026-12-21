import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function SkeletonPage() {
  return (
    <DocPage
      eyebrow="Feedback"
      title="Skeleton"
      description="A pulsing placeholder in the shape of content that is still loading, so the page keeps its layout when the content arrives."
    >
      <ImportSection code={`import { Skeleton } from "@tibeb-ui/ui";`} />
      <Section
        title="Loading card"
        description="Size skeletons with ordinary classes so they match the content they stand in for."
      >
        <Example name="skeleton/card" />
      </Section>
      <Section
        title="Loading rows"
        description="Swap each piece of text for a skeleton of the same height and width, so nothing moves when the data arrives. Press Reload to see it."
      >
        <Example name="skeleton/table" />
      </Section>
      <Section
        title="Props"
        description="Skeleton is a div and accepts every native div attribute."
      >
        <PropsTable
          caption="Skeleton props"
          rows={[
            {
              name: "className",
              type: "string",
              description:
                "Size and shape it like the content, e.g. h-4 w-32 for a line of text or size-10 rounded-full for an avatar.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "Skeletons are hidden from assistive technology.",
          <>
            Mark the loading region with <InlineCode>aria-busy=&quot;true&quot;</InlineCode> and
            include visually hidden text such as &quot;Loading customer details…&quot;.
          </>,
          "The pulse animation stops when the user prefers reduced motion.",
        ]}
      />
    </DocPage>
  );
}
