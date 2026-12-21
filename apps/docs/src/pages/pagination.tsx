import { CodeBlock } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function PaginationPage() {
  return (
    <DocPage
      eyebrow="Navigation"
      title="Pagination"
      description="Moves through pages of results with previous, next and numbered pages. It keeps the same width as the page changes, so buttons never shift under the pointer."
    >
      <ImportSection
        code={`import { Pagination, getPaginationItems } from "@tibeb-ui/navigation";`}
      />
      <Section
        title="Paged list"
        description="Control page with onPageChange and fetch that page's rows. A polite live region tells screen reader users which rows are showing now."
      >
        <Example name="pagination/basic" />
      </Section>
      <Section
        title="Links"
        description="getPageHref renders real links, so pages can be shared, bookmarked and opened in a new tab. siblingCount={0} keeps the control short."
      >
        <Example name="pagination/links" />
      </Section>
      <Section
        title="Translated and right to left"
        description="labels translates the landmark and every accessible name. In right-to-left layouts the order and the arrows flip."
      >
        <Example name="pagination/translated" />
      </Section>
      <Section
        title="Custom layouts"
        description="getPaginationItems returns the pages and ellipses for building your own control."
      >
        <CodeBlock
          label="getPaginationItems"
          code={`getPaginationItems({ page: 5, totalPages: 10 });
// → 1, …, 4, 5, 6, …, 10 as { type: "page", page } and { type: "ellipsis" } items`}
        />
      </Section>
      <Section title="Props" description="Also accepts every native nav attribute.">
        <PropsTable
          caption="Pagination props"
          rows={[
            { name: "totalPages", type: "number", description: "Number of pages. Required." },
            { name: "page", type: "number", description: "Controlled current page, from 1." },
            { name: "defaultPage", type: "number", default: "1", description: "Initial page." },
            {
              name: "onPageChange",
              type: "(page: number) => void",
              description: "Called when the user picks a page.",
            },
            {
              name: "siblingCount",
              type: "number",
              default: "1",
              description: "Pages on each side of the current page.",
            },
            {
              name: "boundaryCount",
              type: "number",
              default: "1",
              description: "Pages always shown at each end.",
            },
            {
              name: "getPageHref",
              type: "(page: number) => string",
              description:
                "Render links instead of buttons. onPageChange still runs when a link is followed.",
            },
            {
              name: "size",
              type: '"sm" | "md"',
              default: '"md"',
              description: "Control height, from the density-aware control sizes.",
            },
            {
              name: "labels",
              type: "Partial<PaginationLabels>",
              description: "Translated nav, previous, next and page names.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          'Renders a nav landmark named "Pagination" with a list of buttons or links. The current page has aria-current="page" and an outline, so it does not rely on color.',
          "Previous and Next are disabled on the first and last page: buttons become disabled, links lose their href and are marked aria-disabled.",
          'Page buttons are named "Page 3"; Previous and Next keep their names when the text is hidden on small screens.',
          "Announce result changes, for example with a polite live region as in the first example.",
        ]}
      />
    </DocPage>
  );
}
