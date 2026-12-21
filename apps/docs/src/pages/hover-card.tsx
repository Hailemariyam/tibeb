import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function HoverCardPage() {
  return (
    <DocPage
      eyebrow="Overlays"
      title="Hover card"
      description="A preview of what sits behind a link, shown when the pointer rests on it or the link gets keyboard focus. It is a shortcut for sighted pointer users, never the only way to the content."
    >
      <ImportSection
        code={`import { HoverCard, HoverCardContent, HoverCardTrigger } from "@tibeb-ui/overlays";`}
      />
      <Section
        title="Profile preview"
        description="Rest the pointer on the handle, or Tab to it. The handle is a real link to the profile page, which holds everything the card shows."
      >
        <Example name="hover-card/profile" />
      </Section>
      <Section
        title="Link preview"
        description="An image, the site and a two-line summary help readers decide whether to follow a link. Remove the padding with p-0 to run the image edge to edge."
      >
        <Example name="hover-card/link-preview" />
      </Section>
      <Section
        title="Placement"
        description="side picks where the card opens and align lines it up with the link. It flips to the other side and slides along the edge when there is no room."
      >
        <Example name="hover-card/placement" />
      </Section>
      <Section title="Props" description="The parts also accept the Radix HoverCard props.">
        <PropsTable
          caption="HoverCard props"
          rows={[
            {
              name: "openDelay",
              type: "number",
              default: "500",
              description:
                "Milliseconds the pointer rests on the link before the card opens, so passing over links does not flash cards.",
            },
            {
              name: "closeDelay",
              type: "number",
              default: "300",
              description: "Milliseconds before closing, long enough to move onto the card.",
            },
            {
              name: "open / defaultOpen",
              type: "boolean",
              description: "The open state, controlled or not.",
            },
            {
              name: "onOpenChange",
              type: "(open: boolean) => void",
              description: "Called when hover, focus or Escape opens or closes the card.",
            },
          ]}
        />
        <PropsTable
          caption="HoverCardContent props"
          rows={[
            {
              name: "side",
              type: '"top" | "right" | "bottom" | "left"',
              default: '"bottom"',
              description:
                "Preferred side. It is physical, so the same in right-to-left. It flips when there is no room.",
            },
            {
              name: "align",
              type: '"start" | "center" | "end"',
              default: '"center"',
              description: "Alignment against the link.",
            },
            {
              name: "sideOffset",
              type: "number",
              default: "6",
              description: "Gap from the link in pixels.",
            },
            {
              name: "arrow",
              type: "boolean",
              default: "false",
              description: "Draw an arrow pointing at the link.",
            },
            {
              name: "container",
              type: "Element | null",
              default: "document.body",
              description:
                "Where the card renders. The nearest PortalContainerProvider sets it for a whole region.",
            },
          ]}
        />
        <PropsTable
          caption="HoverCardTrigger props"
          rows={[
            {
              name: "href",
              type: "string",
              description: "The full content. The trigger renders an <a>.",
            },
            {
              name: "asChild",
              type: "boolean",
              default: "false",
              description: "Use your own link element, such as Link, instead of the <a>.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "The card opens on pointer hover and on keyboard focus of the link, stays open while the pointer is over it, and closes with Escape. Focus stays on the link.",
          "Screen readers do not announce the card, and touch screens never open it. Treat it as a supplementary preview for sighted pointer users.",
          <>
            Make the trigger a real link (an <InlineCode>href</InlineCode>) to a page with the full
            content, so following the link is always enough.
          </>,
          "Links and buttons inside the card are taken out of the Tab order. Never put an action or information that exists only in the card; use a Popover for interactive content.",
        ]}
      />
    </DocPage>
  );
}
