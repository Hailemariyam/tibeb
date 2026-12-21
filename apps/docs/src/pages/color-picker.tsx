import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable, type PropDoc } from "../components/props-table.js";

const panelRows: PropDoc[] = [
  {
    name: "value / defaultValue",
    type: "string | null",
    description: '"#rrggbb", or "#rrggbbaa" with alpha. Input in any case or "#rgb" is accepted.',
  },
  {
    name: "onValueChange",
    type: "(value: string) => void",
    description: "Called with the lowercase hex value as the color changes.",
  },
  {
    name: "alpha",
    type: "boolean",
    default: "false",
    description: "Adds an opacity slider. Values that are not opaque gain an alpha pair.",
  },
  {
    name: "swatches",
    type: "Array<string | { value, label? }>",
    description: "Preset colors, such as the brand palette. Name them for screen readers.",
  },
  {
    name: "labels",
    type: "Partial<ColorPickerLabels>",
    description: "Slider names, hex field text and the color describer, for translation.",
  },
  {
    name: "className",
    type: "string",
    description: "Class of the panel. It fills the width it is given.",
  },
];

export function ColorPickerPage() {
  return (
    <DocPage
      eyebrow="Forms"
      title="Color picker"
      description="A field that opens a color panel: a saturation and brightness area, a hue slider, a hex field and preset swatches. Every control works from the keyboard, and colors are described in words for screen readers."
    >
      <ImportSection code={`import { ColorPicker, ColorPickerPanel } from "@tibeb-ui/forms";`} />
      <Section
        title="In a field"
        description="ColorPicker shows the color and its hex value and opens the panel in a popover. Offer the brand palette as named swatches, so most people pick in one click and never need the area."
      >
        <Example name="color-picker/brand" />
      </Section>
      <Section
        title="Inline, with opacity"
        description="ColorPickerPanel is the same panel without the popover, for settings pages and editors. alpha adds an opacity slider, and the value gains an alpha pair: #1d5fd1cc."
      >
        <Example name="color-picker/panel" />
      </Section>
      <Section title="ColorPicker props">
        <PropsTable
          caption="ColorPicker props, in addition to the panel props below"
          rows={[
            {
              name: "name",
              type: "string",
              description: "Submits the hex value with a native form.",
            },
            {
              name: "placeholder",
              type: "string",
              default: '"Pick a color"',
              description: "Shown when no color is chosen.",
            },
            {
              name: "open / defaultOpen / onOpenChange",
              type: "boolean",
              description: "Control the popover.",
            },
            {
              name: "size / invalid / disabled",
              type: '"sm" | "md" | "lg"  ·  boolean',
              default: '"md"',
              description:
                "Field size and state. Inside a Field, invalid, disabled and required come from it.",
            },
            {
              name: "align / container",
              type: '"start" | "center" | "end"  ·  HTMLElement',
              default: '"start"',
              description: "Alignment of the panel against the field, and where it portals to.",
            },
            {
              name: "panelClassName",
              type: "string",
              description: "Class of the panel inside the popover.",
            },
          ]}
        />
      </Section>
      <Section title="Panel props">
        <PropsTable caption="ColorPickerPanel props" rows={panelRows} />
      </Section>
      <Section title="Helpers">
        <PropsTable
          caption="Color helpers exported from @tibeb-ui/forms"
          rows={[
            {
              name: "normalizeHex(input)",
              type: "string | null",
              description: 'Reads "#1D5FD1", "15d" or "#1d5fd180" as lowercase hex.',
            },
            {
              name: "hexToHsv / hsvToHex",
              type: "HsvColor ↔ string",
              description: "Convert for your own controls. HSV keeps the hue of grays.",
            },
            {
              name: "describeColor(hsv)",
              type: "string",
              description: 'Plain words such as "dark green" or "vivid orange, 40% opaque".',
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          <>
            The area is two sliders, Saturation and Brightness. In either, Left and Right change
            saturation and Up and Down change brightness; hold Shift for steps of 10.
          </>,
          "Each slider's value is read with a description of the color, such as “62%, dark blue”, and the field reads the hex value and the description.",
          <>
            Swatches are toggle buttons named by their <InlineCode>label</InlineCode> and hex value,
            pressed when chosen. The chosen one shows a check as well as a ring, so it is not told
            apart by color alone.
          </>,
          "A hex value that is not a color is flagged when the field is left or Enter is pressed, with a message saying what to type.",
          "Where the browser supports it, a button picks a color from the screen.",
        ]}
      />
    </DocPage>
  );
}
