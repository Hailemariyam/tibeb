import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function SliderPage() {
  return (
    <DocPage
      eyebrow="Forms"
      title="Slider"
      description="Selects a value or a range within limits by dragging or with the keyboard."
    >
      <ImportSection code={`import { Slider } from "@tibeb-ui/ui";`} />
      <Section
        title="Value and range"
        description="Values are arrays: one number for a single thumb, two for a range. Show the current value as text."
      >
        <Example name="slider/basic" />
      </Section>
      <Section title="Props" description="Also accepts the Radix Slider props.">
        <PropsTable
          caption="Slider props"
          rows={[
            { name: "value", type: "number[]", description: "Controlled value." },
            {
              name: "defaultValue",
              type: "number[]",
              description: "Initial value when uncontrolled.",
            },
            {
              name: "onValueChange",
              type: "(value: number[]) => void",
              description: "Called while the value changes.",
            },
            {
              name: "onValueCommit",
              type: "(value: number[]) => void",
              description: "Called when the user stops dragging or presses a key.",
            },
            {
              name: "min / max / step",
              type: "number",
              default: "0 / 100 / 1",
              description: "Limits.",
            },
            {
              name: "thumbLabels",
              type: "string[]",
              description: "Accessible names for each thumb of a range.",
            },
            {
              name: "orientation",
              type: '"horizontal" | "vertical"',
              default: '"horizontal"',
              description: "Direction of the track.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "Each thumb has role=slider. aria-label or aria-labelledby on the Slider is applied to the thumb.",
          "Arrow keys change the value by one step, Page Up/Down by ten steps, Home and End jump to the limits.",
          "Thumbs have a 24×24px pointer target.",
        ]}
      />
    </DocPage>
  );
}
