import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function VirtualizedListPage() {
  return (
    <DocPage
      eyebrow="Data display"
      title="Virtualized list"
      description="A long list that stays fast: only the items in view are in the page, so ten thousand rows scroll like ten. Items may differ in height and are measured as they render."
    >
      <ImportSection code={`import { VirtualizedList } from "@tibeb-ui/data-display";`} />
      <Section
        title="Ten thousand transactions"
        description="getItemKey keeps rows stable. Some rows carry a note and are taller; they are measured, not guessed. listRef.scrollToIndex jumps to an item, here from a transaction number."
      >
        <Example name="virtualized-list/transactions" />
      </Section>
      <Section
        title="Infinite loading"
        description="onEndReached fires as the user nears the end while hasMore is true. Show loadingMore while the next page loads; its arrival is announced. totalCount tells screen readers the full size."
      >
        <Example name="virtualized-list/infinite" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="VirtualizedList props"
          rows={[
            { name: "items", type: "readonly T[]", description: "The loaded items." },
            {
              name: "renderItem",
              type: "(item, index) => ReactNode",
              description: "Renders one item.",
            },
            {
              name: "getItemKey",
              type: "(item, index) => Key",
              description: "A stable key, such as an id. Defaults to the index.",
            },
            {
              name: "aria-label",
              type: "string",
              description: "Required. Names the scroll region.",
            },
            {
              name: "height",
              type: "number | string",
              default: "384",
              description: "Height of the scroll box.",
            },
            {
              name: "estimateSize",
              type: "number",
              default: "56",
              description: "Expected item height before measuring.",
            },
            { name: "gap", type: "number", default: "0", description: "Space between items." },
            {
              name: "overscan",
              type: "number",
              default: "6",
              description: "Items rendered beyond each edge.",
            },
            {
              name: "onEndReached / hasMore / loadingMore",
              type: "() => void / boolean",
              description: "Infinite loading.",
            },
            {
              name: "endReachedThreshold",
              type: "number",
              default: "5",
              description: "How many items before the end onEndReached fires.",
            },
            {
              name: "totalCount",
              type: "number",
              description: "The full size when only part is loaded.",
            },
            {
              name: "emptyState",
              type: "ReactNode",
              description: "Shown when there are no items.",
            },
            {
              name: "listRef",
              type: "Ref<VirtualizedListHandle>",
              description: "scrollToIndex(index, { align }).",
            },
            {
              name: "labels",
              type: "Partial<VirtualizedListLabels>",
              description: "Loading row and announcement text, for translation.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "The scroll box is a named, focusable region, so keyboard users can scroll it with the arrow keys and Page Up and Page Down.",
          "Each item is read with its position and the full size, such as “item 4,210 of 10,000”, though only nearby items exist in the page.",
          <>
            In-page search (Ctrl+F) finds only rendered items. For long lists, offer a search field
            or a jump control and use <InlineCode>scrollToIndex</InlineCode>.
          </>,
          "New pages are announced once they arrive (“30 more loaded, 60 of 240 shown”), not on every scroll.",
        ]}
      />
    </DocPage>
  );
}
