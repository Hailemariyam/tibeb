import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function SpinnerPage() {
  return (
    <DocPage
      eyebrow="Feedback"
      title="Spinner"
      description="A small spinning indicator for work of unknown length, such as a payment being sent. It takes the current text color and size from its surroundings."
    >
      <ImportSection code={`import { Spinner } from "@tibeb-ui/ui";`} />
      <Section
        title="Status in a list"
        description="Show a spinner where the result will appear, and say in words what is happening. When the text says it, mark the spinner decorative."
      >
        <Example name="spinner/payment" />
      </Section>
      <Section
        title="Sizes and colors"
        description="Five sizes from 12 to 32 pixels. Set the color with a text class."
      >
        <Example name="spinner/sizes" />
      </Section>
      <Section
        title="In buttons and badges"
        description="Button has a loading prop that shows the spinner for you, keeps its width and blocks repeat clicks. Inside a badge, use the extra-small size."
      >
        <Example name="spinner/buttons" />
      </Section>
      <Section
        title="With a label"
        description="On its own, the spinner announces its label once as a status. Hide the visible text from screen readers so it is not read twice."
      >
        <Example name="spinner/inline" />
      </Section>
      <Section title="Props" description="Also accepts every native span attribute.">
        <PropsTable
          caption="Spinner props"
          rows={[
            {
              name: "size",
              type: '"xs" | "sm" | "md" | "lg" | "xl"',
              default: '"md"',
              description: "Icon size.",
            },
            {
              name: "label",
              type: "string",
              default: '"Loading"',
              description: "Text announced to screen readers.",
            },
            {
              name: "decorative",
              type: "boolean",
              default: "false",
              description:
                "Hide from assistive technology when the surrounding UI already announces loading.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          <>
            Renders <InlineCode>role="status"</InlineCode> with a visually hidden label,
            &quot;Loading&quot; by default. Translate it, or describe the work: &quot;Sending
            payment&quot;.
          </>,
          "With decorative, it is hidden from assistive technology; the surrounding text or aria-busy must say that something is loading.",
          "It keeps spinning, more slowly, when the user prefers reduced motion, so the page never looks frozen.",
        ]}
      />
    </DocPage>
  );
}
