import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";

export function SkeletonPage() {
  return (
    <DocPage
      eyebrow="Feedback"
      title="Skeleton"
      description="A placeholder in the shape of content that is still loading, which reduces layout shift."
    >
      <ImportSection code={`import { Skeleton } from "@tibeb-ui/ui";`} />
      <Section
        title="Loading card"
        description="Size skeletons with ordinary classes so they match the content they stand in for."
      >
        <Example name="skeleton/card" />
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
