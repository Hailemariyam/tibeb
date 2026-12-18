import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function KanbanBoardPage() {
  return (
    <DocPage
      eyebrow="Data display"
      title="Kanban board"
      description="Cards in columns that move between stages: loan applications, support tickets, hiring. Drag with a pointer, move from the keyboard, or use each card's Move menu."
    >
      <ImportSection
        code={`import { KanbanBoard, moveKanbanItem, type KanbanColumn } from "@tibeb-ui/data-display";`}
      />
      <Section
        title="Loan pipeline"
        description="Drag a card by its handle. From the keyboard, focus a handle, press Space, move with the arrow keys and press Space again. Column limits warn when a stage has too much work."
      >
        <Example name="kanban-board/loans" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="KanbanBoard props"
          rows={[
            { name: "label", type: "string", description: "Names the board's scroll region." },
            {
              name: "columns",
              type: "{ id, title, limit? }[]",
              description:
                "The stages, in order. limit marks a column over its work-in-progress limit.",
            },
            {
              name: "items",
              type: "{ id, columnId, … }[]",
              description: "The cards in display order.",
            },
            {
              name: "onItemsChange",
              type: "(items, move) => void",
              description:
                "The reordered cards after a drop or a menu move. move is { itemId, from, to, index } for saving.",
            },
            {
              name: "getItemLabel",
              type: "(item) => string",
              description: "A short, unique name for announcements and button names.",
            },
            { name: "renderItem", type: "(item) => ReactNode", description: "The card's content." },
            {
              name: "renderColumnFooter",
              type: "(column) => ReactNode",
              description: "Content under a column, such as an “Add card” button.",
            },
            {
              name: "labels / locale",
              type: "KanbanLabels · string",
              description: "Every announced and visible string.",
            },
          ]}
        />
      </Section>
      <Section title="Moving cards yourself">
        <PropsTable
          caption="Helpers exported from @tibeb-ui/data-display"
          rows={[
            {
              name: "moveKanbanItem(items, id, columnId, index)",
              type: "items",
              description: "Moves a card to a column and position; past the end means last.",
            },
            {
              name: "columnItems(items, columnId)",
              type: "items",
              description: "The cards of one column, in order.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "Each column is a section with a heading and a list named with its card count and limit.",
          <>
            Drag handles describe how to move a card from the keyboard. Picking up, moving over a
            column and dropping are announced with the position, e.g. “Dropped LA-2041 in Credit
            review, position 2 of 3.”
          </>,
          <>
            Every card has a <InlineCode>Move</InlineCode> menu (move up, move down, move to a
            column) for people who cannot drag; focus returns to the card after the move.
          </>,
          "Over-limit columns say “Over limit” in words as well as color.",
        ]}
      />
    </DocPage>
  );
}
