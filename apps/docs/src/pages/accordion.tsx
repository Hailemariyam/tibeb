import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function AccordionPage() {
  return (
    <DocPage
      eyebrow="Layout"
      title="Accordion"
      description="A stack of headings that each reveal a section of content, for FAQs, product details and step-by-step guides."
    >
      <ImportSection
        code={`import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@tibeb-ui/ui";`}
      />
      <Section
        title="FAQ"
        description="type single keeps one answer open, and collapsible lets it close again. The questions sit under an h3 here, so headingLevel makes each one an h4."
      >
        <Example name="accordion/faq" />
      </Section>
      <Section
        title="Several open at once"
        description="With type multiple, any number of items stay open, and defaultValue takes an array of the items that start open."
      >
        <Example name="accordion/multiple" />
      </Section>
      <Section
        title="Contained"
        description="variant contained puts each item on its own bordered surface and tints the open one. A leading icon goes first in the trigger; indent the content to line up with the title."
      >
        <Example name="accordion/contained" />
      </Section>
      <Section
        title="Amharic and right to left"
        description="Amharic is written left to right, so it needs only lang. In a right-to-left scope the chevron moves to the left edge and the arrow keys follow the reading order."
      >
        <Example name="accordion/rtl" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="Accordion props"
          rows={[
            {
              name: "type",
              type: '"single" | "multiple"',
              description: "One open item at a time, or any number. Required.",
            },
            {
              name: "collapsible",
              type: "boolean",
              default: "false",
              description: 'With type="single", lets the open item close so none are open.',
            },
            {
              name: "value / defaultValue",
              type: "string · string[]",
              description:
                "The open item's value (an array with type multiple), controlled or not.",
            },
            {
              name: "onValueChange",
              type: "(value) => void",
              description: "Called with the new open value or values.",
            },
            {
              name: "variant",
              type: '"default" | "contained"',
              default: '"default"',
              description:
                "A list divided by hairlines, or each item on its own surface with a gap between.",
            },
            {
              name: "headingLevel",
              type: "1 | 2 | 3 | 4 | 5 | 6",
              default: "3",
              description: "The heading that wraps every trigger, so it fits the page outline.",
            },
            {
              name: "disabled / dir",
              type: 'boolean · "ltr" | "rtl"',
              description:
                "Disable every item; set the direction (defaults to the nearest DirectionProvider).",
            },
          ]}
        />
        <PropsTable
          caption="AccordionItem, AccordionTrigger and AccordionContent props"
          rows={[
            {
              name: "value",
              type: "string",
              description:
                "AccordionItem: identifies the item in value and defaultValue. Required.",
            },
            {
              name: "disabled",
              type: "boolean",
              default: "false",
              description:
                "AccordionItem: the trigger cannot be pressed and is skipped by arrow keys.",
            },
            {
              name: "headingLevel",
              type: "1 | 2 | 3 | 4 | 5 | 6",
              description:
                "AccordionTrigger: overrides the Accordion's heading level for this item.",
            },
            {
              name: "className",
              type: "string",
              description:
                "AccordionContent: styles the inner wrapper that holds the padding, so the height animation stays smooth.",
            },
            {
              name: "forceMount",
              type: "true",
              description:
                "AccordionContent: keep closed content in the DOM, for example to animate it yourself.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "Each trigger is a button inside a heading, with aria-expanded and aria-controls. The open content is a region named by its trigger.",
          "Tab reaches each trigger; Enter or Space toggles it; Arrow Down, Arrow Up, Home and End move between triggers.",
          "Choose headingLevel so the questions sit one level below the heading above them.",
          "An open item in a single accordion without collapsible cannot close, and its trigger is marked aria-disabled.",
          "The open state shows in the turned chevron and aria-expanded, not only in color; animations stop under reduced motion.",
        ]}
      />
    </DocPage>
  );
}
