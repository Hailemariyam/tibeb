import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function ButtonGroupPage() {
  return (
    <DocPage
      eyebrow="Actions"
      title="Button group"
      description="Joins related buttons, menu triggers and fields into one bar, with shared borders and rounded outer corners."
    >
      <ImportSection
        code={`import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from "@tibeb-ui/ui";`}
      />
      <Section
        title="Message toolbar"
        description="Nest groups to make clusters with a gap between them; the outer group wraps on narrow screens. A dropdown trigger joins like any button."
      >
        <Example name="button-group/toolbar" />
      </Section>
      <Section
        title="Split button"
        description={
          <>
            A main action with a menu of alternatives. Filled buttons have no border, so a{" "}
            <InlineCode>ButtonGroupSeparator</InlineCode> marks where one ends.
          </>
        }
      >
        <Example name="button-group/split-button" />
      </Section>
      <Section
        title="With a field"
        description={
          <>
            Inputs and Select triggers join too. <InlineCode>ButtonGroupText</InlineCode> adds a
            prefix or unit; with <InlineCode>asChild</InlineCode> and a Label it also names the
            input. Give a Select trigger a width, or let a full-width group stretch the input.
          </>
        }
      >
        <Example name="button-group/input" />
      </Section>
      <Section
        title="Vertical"
        description="orientation vertical stacks the children and joins their top and bottom edges, as in map zoom controls."
      >
        <Example name="button-group/vertical" />
      </Section>
      <Section
        title="Sizes"
        description="The group has no size of its own: give every child the same size so the bar stays even."
      >
        <Example name="button-group/sizes" />
      </Section>
      <Section
        title="Nested groups"
        description="A group that contains groups lays them out with a gap and leaves their children alone, which suits pagination."
      >
        <Example name="button-group/nested" />
      </Section>
      <Section title="Props" description="All parts also accept the attributes of their element.">
        <PropsTable
          caption="ButtonGroup props"
          rows={[
            {
              name: "orientation",
              type: '"horizontal" | "vertical"',
              default: '"horizontal"',
              description: "Lay children in a row or a column. Also sets data-orientation.",
            },
            {
              name: "aria-label",
              type: "string",
              description: "Names the group for screen readers, such as “Message actions”.",
            },
          ]}
        />
        <PropsTable
          caption="ButtonGroupText and ButtonGroupSeparator props"
          rows={[
            {
              name: "asChild",
              type: "boolean",
              default: "false",
              description: "ButtonGroupText: render its child (a Label) with the text style.",
            },
            {
              name: "orientation",
              type: '"horizontal" | "vertical"',
              default: "across the group",
              description:
                "ButtonGroupSeparator: defaults to vertical in a row, horizontal in a column.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          'Renders role="group". Name it with aria-label so screen readers announce the cluster, for example “Message actions”.',
          "Every child keeps its own Tab stop and keyboard behaviour. For on/off buttons with arrow-key navigation, use a Toggle group.",
          "The focused child's ring is drawn above its neighbours, so it is never clipped by the bar.",
          "Separators are decorative and skipped by screen readers.",
        ]}
      />
    </DocPage>
  );
}
