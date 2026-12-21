import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function CollapsiblePage() {
  return (
    <DocPage
      eyebrow="Layout"
      title="Collapsible"
      description="One section that shows and hides with a single trigger, such as an order's line items or a longer list."
    >
      <ImportSection
        code={`import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@tibeb-ui/ui";`}
      />
      <Section
        title="Order details"
        description="The trigger has no styles of its own. With asChild it becomes a Button, which receives aria-expanded and data-state, so its chevron can turn with group-data-[state=open]/button."
      >
        <Example name="collapsible/order" />
      </Section>
      <Section
        title="Show more"
        description="Keep the first few rows visible and put the rest in the content. A controlled open state lets the label change between Show 3 more and Show fewer."
      >
        <Example name="collapsible/show-more" />
      </Section>
      <Section
        title="Nested groups"
        description="Collapsibles nest. Here each trigger is a styled full-width row with a chevron that turns, and flips in right-to-left layouts."
      >
        <Example name="collapsible/nested" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="Collapsible props"
          rows={[
            {
              name: "open / defaultOpen",
              type: "boolean",
              default: "false",
              description: "Whether the content shows, controlled or not.",
            },
            {
              name: "onOpenChange",
              type: "(open: boolean) => void",
              description: "Called when the trigger is pressed.",
            },
            {
              name: "disabled",
              type: "boolean",
              default: "false",
              description: "The trigger cannot be pressed.",
            },
          ]}
        />
        <PropsTable
          caption="CollapsibleTrigger and CollapsibleContent props"
          rows={[
            {
              name: "asChild",
              type: "boolean",
              default: "false",
              description:
                "CollapsibleTrigger: render the child element (usually a Button) instead of a plain button, merging props and behaviour.",
            },
            {
              name: "className",
              type: "string",
              description:
                "CollapsibleContent: classes for the animated wrapper. Put padding on a child so the height animation stays smooth.",
            },
            {
              name: "forceMount",
              type: "true",
              description: "CollapsibleContent: keep the content in the DOM while closed.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "The trigger is a button with aria-expanded and aria-controls pointing at the content.",
          "Enter or Space toggles it. Focus stays on the trigger, so put the content right after it, or tell people where new rows appear.",
          "Give the trigger a name that says what it reveals; an icon-only trigger needs an aria-label.",
          "The content opens with a short height animation that stops under reduced motion.",
        ]}
      />
    </DocPage>
  );
}
