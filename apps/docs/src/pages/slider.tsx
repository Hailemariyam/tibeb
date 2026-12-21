import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function SliderPage() {
  return (
    <DocPage
      eyebrow="Forms"
      title="Slider"
      description="A track with one or two thumbs for choosing a number or a range between limits, by dragging or with the keyboard."
    >
      <ImportSection code={`import { Slider } from "@tibeb-ui/ui";`} />
      <Section
        title="Value and range"
        description="Values are arrays: one number for a single thumb, two for a range. Show the current value as text beside the label, and give getValueText the same words so screen readers hear “ETB 1,500” rather than 1500."
      >
        <Example name="slider/basic" />
      </Section>
      <Section
        title="Steps with marks"
        description="step snaps the thumb to fixed values. Marks under the track help people aim; hide them from assistive technology, since the thumb announces its own value."
      >
        <Example name="slider/steps" />
      </Section>
      <Section
        title="Vertical and disabled"
        description="orientation vertical stands the track up, 10rem tall unless its container is taller; Arrow Up raises the value. A disabled slider is dimmed and cannot be moved."
      >
        <Example name="slider/vertical" />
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
              name: "getValueText",
              type: "(value: number, thumbIndex: number) => string",
              description:
                "The text read for a thumb's value, such as “10%” or “ETB 1,500”. Without it the bare number is read.",
            },
            {
              name: "minStepsBetweenThumbs",
              type: "number",
              default: "0",
              description: "Keeps the thumbs of a range at least this many steps apart.",
            },
            {
              name: "disabled / inverted / name",
              type: "boolean · string",
              description:
                "Disable the slider (a Field's disabled applies too); fill from the end; submit the value with a native form.",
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
          "Inside a Field the label names the thumb and the description is read with it. Give each thumb of a range its own name with thumbLabels.",
          "In forced-colors mode the filled part of the track takes the Highlight color, so the value stays visible.",
        ]}
      />
    </DocPage>
  );
}
