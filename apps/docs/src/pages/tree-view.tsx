import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function TreeViewPage() {
  return (
    <DocPage
      eyebrow="Data display"
      title="Tree view"
      description="A hierarchy people expand and collapse: folders, an account chart, permissions or an org structure. It follows the WAI-ARIA tree pattern, with one Tab stop and the arrow keys inside."
    >
      <ImportSection code={`import { TreeView, type TreeNode } from "@tibeb-ui/data-display";`} />
      <Section
        title="Documents"
        description="Single selection, with onAction for Enter or double click. The Archive folder loads its children on demand through loadChildren."
      >
        <Example name="tree-view/documents" />
      </Section>
      <Section
        title="Permissions"
        description='selectionMode="multiple" shows checkboxes. Checking a parent checks every leaf under it; a parent shows mixed when only some are checked. Disabled nodes are skipped.'
      >
        <Example name="tree-view/permissions" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="TreeView props"
          rows={[
            {
              name: "nodes",
              type: "TreeNode[]",
              description:
                "Nodes have id, label, and optional description, icon, disabled, children and hasChildren.",
            },
            {
              name: "selectionMode",
              type: '"none" | "single" | "multiple"',
              default: '"single"',
              description: "Select one node, check many, or only expand and activate.",
            },
            {
              name: "selectedIds / defaultSelectedIds",
              type: "string[]",
              description: "Selected ids. In multiple mode, the checked leaves.",
            },
            {
              name: "onSelectedIdsChange",
              type: "(ids: string[]) => void",
              description: "Called as the selection changes.",
            },
            {
              name: "expandedIds / defaultExpandedIds / onExpandedIdsChange",
              type: "string[]",
              description: "Which branches are open.",
            },
            {
              name: "onAction",
              type: "(node) => void",
              description: "Enter or double click: open a file, go to a record.",
            },
            {
              name: "loadChildren",
              type: "(node) => Promise<TreeNode[]>",
              description: "Loads the children of a hasChildren node the first time it opens.",
            },
            {
              name: "renderLabel",
              type: "(node) => ReactNode",
              description: "Custom label content. Keep it text-like: the row is the control.",
            },
            {
              name: "aria-label / aria-labelledby",
              type: "string",
              description: "Names the tree. One is required.",
            },
            {
              name: "labels",
              type: "Partial<TreeViewLabels>",
              description: "Loading and error announcements, for translation.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "Up and Down move between visible nodes; Right opens a branch or moves to its first child; Left closes it or moves to the parent; Home and End jump to the ends.",
          <>
            Typing a name jumps to it, <InlineCode>*</InlineCode> opens every branch at the same
            level, Space selects or checks, and Enter selects and runs onAction.
          </>,
          "Each node is read with its level, position and size, and whether it is open, selected or checked (including “mixed”). Right and Left swap in right-to-left languages.",
          "Loading children shows a spinner on the node and is announced; a failure is announced and the node stays closed so it can be tried again.",
        ]}
      />
    </DocPage>
  );
}
