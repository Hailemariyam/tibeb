import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function RatingPage() {
  return (
    <DocPage
      eyebrow="Forms"
      title="Rating"
      description="Stars for collecting feedback and showing review scores: native radio buttons when interactive, a single image with the value in words when read-only."
    >
      <ImportSection code={`import { Rating } from "@tibeb-ui/forms";`} />
      <Section
        title="Feedback form"
        description="itemLabels gives each star a word, shown with showValue and read with the star. precision={0.5} allows half stars: click the left half of a star. Choose the current value again, or press Delete, to clear it."
      >
        <Example name="rating/feedback" />
      </Section>
      <Section
        title="Read-only"
        description="readOnly draws any fraction, such as 4.3, and is read as “4.3 out of 5 stars”. A null value reads “Not rated yet”."
      >
        <Example name="rating/reviews" />
      </Section>
      <Section
        title="Sizes, glyphs and Amharic"
        description="size sm suits lists and lg touch screens. icon swaps the star for another lucide glyph. Translate the word for each star with itemLabels and the names read for each choice with labels.item."
      >
        <Example name="rating/sizes" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="Rating props"
          rows={[
            {
              name: "value / defaultValue",
              type: "number | null",
              description: "The rating, or null for none.",
            },
            {
              name: "onValueChange",
              type: "(value: number | null) => void",
              description: "Called with the new rating, or null when cleared.",
            },
            { name: "max", type: "number", default: "5", description: "Number of stars." },
            {
              name: "precision",
              type: "1 | 0.5",
              default: "1",
              description: "Whole or half stars.",
            },
            {
              name: "itemLabels",
              type: "string[]",
              description: 'A word for each whole star: "Poor" … "Excellent".',
            },
            {
              name: "showValue",
              type: "boolean",
              default: "false",
              description: "Shows the value, or the hovered choice, beside the stars.",
            },
            {
              name: "clearable",
              type: "boolean",
              default: "true",
              description: "Choosing the current value again, or Delete, clears it.",
            },
            {
              name: "readOnly",
              type: "boolean",
              default: "false",
              description: "A single image with the value in words.",
            },
            {
              name: "name / required / disabled / invalid",
              type: "string / boolean",
              description: "Form behavior. Inside a Field these come from the Field.",
            },
            {
              name: "size",
              type: '"sm" | "md" | "lg"',
              default: '"md"',
              description: "Star size. Use lg for touch-first forms.",
            },
            {
              name: "icon",
              type: "ComponentType",
              default: "Star",
              description: "Another glyph, such as a heart.",
            },
            {
              name: "labels",
              type: "Partial<RatingLabels>",
              description: "Names of the choices and the read-only text, for translation.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "The stars are a radio group named by the Field label: Tab moves in, the arrow keys change the value, and required is enforced by the browser.",
          <>
            Each choice is named by its value and word, such as “4 stars, Very good”. Translate the
            names with <InlineCode>labels.item</InlineCode>.
          </>,
          "Each star is a target of at least 24 by 24 pixels; with half stars the halves of a star share it.",
          "Filled stars have a darker outline so the shape keeps a 3:1 contrast in every theme.",
        ]}
      />
    </DocPage>
  );
}
