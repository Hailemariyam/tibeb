import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function TooltipPage() {
  return (
    <DocPage
      eyebrow="Overlays"
      title="Tooltip"
      description="A short text hint shown when its trigger is hovered or focused."
    >
      <ImportSection
        code={`import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@tibeb-ui/ui";`}
      />
      <Section title="Examples">
        <Example name="tooltip/basic" />
      </Section>
      <Section
        title="Provider"
        description="Wrap the app in TooltipProvider so moving between triggers opens the next tooltip without delay. Without it, each tooltip provides its own."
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
              description: "Gap from the trigger.",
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
