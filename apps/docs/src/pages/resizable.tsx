import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function ResizablePage() {
  return (
    <DocPage
      eyebrow="Layout"
      title="Resizable"
      description="Panels the user can resize by dragging or with the keyboard, for mail clients, editors and dashboards. Layouts can be remembered between visits."
    >
      <ImportSection
        code={`import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@tibeb-ui/layouts";`}
      />
      <Section
        title="Mail layout"
        description="Folders, a message list and a reading pane in a frame of fixed height. Sizes are percentages written as strings, such as 22%; minSize and maxSize keep each pane usable. Each handle is named for the panel it resizes."
      >
        <Example name="resizable/mail" />
      </Section>
      <Section
        title="Vertical"
        description="A vertical orientation stacks the panels, like an editor above its terminal. Drag the line, or focus it with Tab and use the up and down arrows."
      >
        <Example name="resizable/editor" />
      </Section>
      <Section
        title="Handle"
        description="withHandle adds a grip to the line, so the handle is easy to find on touch screens and in sparse layouts. The pointer target is wider than the line in either case."
      >
        <Example name="resizable/handle" />
      </Section>
      <Section
        title="Nested groups"
        description="Put a group inside a panel for grids. With autoSaveId each group saves its layout to localStorage: drag a handle, reload the page and the layout comes back. Give every panel a stable id so the saved sizes find their panels."
      >
        <Example name="resizable/nested" />
      </Section>
      <Section
        title="Right to left"
        description="A horizontal group follows the reading direction: in Arabic the first panel is on the right. Dragging and the arrow keys still move the handle the way they point."
      >
        <Example name="resizable/rtl" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="ResizablePanelGroup props"
          rows={[
            {
              name: "orientation",
              type: '"horizontal" | "vertical"',
              default: '"horizontal"',
              description:
                "Panels side by side or stacked. direction is accepted as an alias for code written for shadcn/ui.",
            },
            {
              name: "autoSaveId",
              type: "string",
              description:
                "Remember the layout between visits under this key. Panels need stable ids.",
            },
            {
              name: "storage",
              type: "{ getItem; setItem }",
              default: "localStorage",
              description:
                "Where autoSaveId saves, such as sessionStorage or a cookie wrapper for server rendering.",
            },
            {
              name: "defaultLayout",
              type: "{ [panelId]: number }",
              description: "Initial sizes in percent by panel id, instead of each defaultSize.",
            },
            {
              name: "onLayoutChange / onLayoutChanged",
              type: "(layout) => void",
              description:
                "Called on every move while dragging, or once when a resize ends (use this one to save).",
            },
            {
              name: "groupRef",
              type: "Ref<{ getLayout; setLayout }>",
              description: "Read or set the whole layout, for a Reset layout button.",
            },
            {
              name: "disabled",
              type: "boolean",
              default: "false",
              description: "Turn resizing off for every handle in the group.",
            },
          ]}
        />
        <PropsTable
          caption="ResizablePanel props"
          rows={[
            {
              name: "id",
              type: "string",
              description: "Identifies the panel in layouts. Required for autoSaveId.",
            },
            {
              name: "defaultSize",
              type: "string | number",
              description:
                'Starting size: "25%" or "25" is percent, "240px" or "16rem" is fixed, a bare number is pixels. Defaults to an equal share.',
            },
            {
              name: "minSize / maxSize",
              type: "string | number",
              default: '"0%" · "100%"',
              description: "Limits for dragging and the keyboard, in the same units.",
            },
            {
              name: "collapsible / collapsedSize",
              type: "boolean · string | number",
              default: 'false · "0%"',
              description:
                "Let the panel fold to collapsedSize when dragged below minSize. Enter on the handle before it toggles it.",
            },
            {
              name: "panelRef",
              type: "Ref<{ collapse; expand; resize; getSize; isCollapsed }>",
              description: "Resize or collapse the panel from code, for a toolbar button.",
            },
            {
              name: "onResize",
              type: "(size, id, previous) => void",
              description: "Called with the size in percent and pixels whenever it changes.",
            },
          ]}
        />
        <PropsTable
          caption="ResizableHandle props"
          rows={[
            {
              name: "withHandle",
              type: "boolean",
              default: "false",
              description: "Show a grip on the line.",
            },
            {
              name: "aria-label",
              type: "string",
              description:
                "Names the handle for screen readers, such as Resize folders. Use aria-labelledby to point at a visible panel title instead.",
            },
            {
              name: "disabled",
              type: "boolean",
              default: "false",
              description: "Stop this handle from resizing its panels.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "Each handle is a focusable separator following the window splitter pattern: aria-valuenow is the size of the panel before it, aria-valuemin and aria-valuemax its limits, and aria-controls points at that panel.",
          "Arrow keys resize, Home and End move to the limits, Enter collapses or expands a collapsible panel, and F6 moves focus to the next handle. A double click resets the panel to its default size.",
          "Name every handle with aria-label, such as Resize folders, so the separators can be told apart.",
          "The focus ring shows only for keyboard focus. Pointing at or dragging a handle shows a band in the ring color, and the line keeps a system color in forced-colors mode.",
          "In a right-to-left scope the layout mirrors, and dragging and the left and right arrows follow the screen, not the source order.",
          "Panel content scrolls when it is larger than the panel. If it has nothing focusable, keep it short enough to fit or give it a focusable container, so keyboard users can scroll it.",
        ]}
      />
    </DocPage>
  );
}
