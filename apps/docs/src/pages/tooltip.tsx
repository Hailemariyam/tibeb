import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function TooltipPage() {
  return (
    <DocPage
      eyebrow="Overlays"
      title="Tooltip"
      description="A short text hint that appears when a control is hovered or focused, such as the name and shortcut of an icon button."
    >
      <ImportSection
        code={`import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@tibeb-ui/ui";`}
      />
      <Section
        title="Toolbar"
        description="Icon buttons carry their name in an aria-label; the tooltip shows it on screen with the shortcut. One TooltipProvider around the row opens the next tooltip at once as the pointer moves along."
      >
        <Example name="tooltip/toolbar" />
      </Section>
      <Section
        title="Hints for text and badges"
        description="Explain a term or a status. A trigger that is not a button needs to be focusable, so keyboard users can open the hint too."
      >
        <Example name="tooltip/basic" />
      </Section>
      <Section
        title="Placement"
        description="side picks the preferred side. The tooltip flips and slides along the edge when there is no room."
      >
        <Example name="tooltip/sides" />
      </Section>
      <Section
        title="Props"
        description="Wrap the app in TooltipProvider so moving between triggers opens the next tooltip without delay. Without it, each tooltip provides its own. The parts also accept the Radix Tooltip props."
      >
        <PropsTable
          caption="TooltipProvider props"
          rows={[
            {
              name: "delayDuration",
              type: "number",
              default: "300",
              description: "Milliseconds of hover before a tooltip opens.",
            },
            {
              name: "skipDelayDuration",
              type: "number",
              default: "300",
              description: "Time to open the next tooltip instantly after one closes.",
            },
          ]}
        />
        <PropsTable
          caption="Tooltip props"
          rows={[
            {
              name: "open / defaultOpen / onOpenChange",
              type: "boolean / boolean / (open: boolean) => void",
              description: "The open state, controlled or not.",
            },
            {
              name: "delayDuration",
              type: "number",
              description: "Overrides the provider's delay for this tooltip.",
            },
          ]}
        />
        <PropsTable
          caption="TooltipContent props"
          rows={[
            {
              name: "side",
              type: '"top" | "right" | "bottom" | "left"',
              default: '"top"',
              description: "Preferred side; it flips when there is no room.",
            },
            { name: "arrow", type: "boolean", default: "true", description: "Draw an arrow." },
            {
              name: "sideOffset",
              type: "number",
              default: "6",
              description: "Gap from the trigger in pixels.",
            },
            {
              name: "align",
              type: '"start" | "center" | "end"',
              default: '"center"',
              description: "Alignment against the trigger.",
            },
            {
              name: "container",
              type: "HTMLElement | null",
              default: "document.body",
              description:
                "Where the tooltip renders. The nearest PortalContainerProvider sets it for a whole region.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "The tooltip describes its trigger with aria-describedby and opens on keyboard focus as well as hover.",
          "Escape closes it. It stays open while the pointer moves onto it (WCAG 1.4.13).",
          <>
            The trigger must be focusable. Use <InlineCode>asChild</InlineCode> with a button, or
            add tabIndex to non-interactive content.
          </>,
          "Tooltips cannot hold links or buttons, and are not shown on touch screens: never put essential information only in a tooltip.",
        ]}
      />
    </DocPage>
  );
}
