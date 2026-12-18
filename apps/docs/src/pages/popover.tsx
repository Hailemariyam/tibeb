import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function PopoverPage() {
  return (
    <DocPage
      eyebrow="Overlays"
      title="Popover"
      description="Non-modal content anchored to a trigger: quick settings, sharing, extra detail. The page stays usable behind it."
    >
      <ImportSection
        code={`import {
  Popover,
  PopoverAnchor,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from "@tibeb-ui/overlays";`}
      />
      <Section
        title="Interactive content"
        description="Popovers can hold form controls. Focus moves in when it opens and returns to the trigger when it closes."
      >
        <Example name="popover/share" />
      </Section>
      <Section
        title="Explanation"
        description="Use a popover rather than a tooltip when the text is long or needs to be reachable on touch screens."
      >
        <Example name="popover/info" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="PopoverContent props"
          rows={[
            {
              name: "side",
              type: '"top" | "right" | "bottom" | "left"',
              default: '"bottom"',
              description: "Preferred side. It flips when there is no room.",
            },
            {
              name: "align",
              type: '"start" | "center" | "end"',
              default: '"center"',
              description: "Alignment against the trigger.",
            },
            {
              name: "sideOffset",
              type: "number",
              default: "6",
              description: "Distance from the trigger in pixels.",
            },
            {
              name: "arrow",
              type: "boolean",
              default: "false",
              description: "Draw an arrow pointing at the trigger.",
            },
            {
              name: "container",
              type: "HTMLElement | null",
              default: "document.body",
              description: "Where the popover is portalled.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          <>
            The content has <InlineCode>role="dialog"</InlineCode>. Name it with{" "}
            <InlineCode>aria-label</InlineCode>, or <InlineCode>aria-labelledby</InlineCode>{" "}
            pointing at a visible heading.
          </>,
          "Escape and clicking outside close it; focus returns to the trigger.",
          "The trigger exposes aria-expanded and aria-controls.",
          "For a decision the user must make before continuing, use a dialog instead.",
        ]}
      />
    </DocPage>
  );
}
