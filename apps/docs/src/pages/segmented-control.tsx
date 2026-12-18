import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function SegmentedControlPage() {
  return (
    <DocPage
      eyebrow="Forms"
      title="Segmented control"
      description="A few mutually exclusive options side by side, such as a period or a view. The choice applies at once."
    >
      <ImportSection code={`import { SegmentedControl } from "@tibeb-ui/ui";`} />
      <Section
        title="Periods and views"
        description="Short labels such as 7D need an ariaLabel with the full name. Icons sit beside a word; an icon alone needs an ariaLabel."
      >
        <Example name="segmented-control/basic" />
      </Section>
      <Section
        title="In a field"
        description="A Field names and describes the group. fullWidth stretches the options; size matches sm buttons and inputs. With name, the choice is submitted with a form."
      >
        <Example name="segmented-control/field" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="SegmentedControl props"
          rows={[
            {
              name: "options",
              type: "{ value; label; ariaLabel?; disabled? }[]",
              description:
                "The choices, in order. label can be a word, an abbreviation or an icon.",
            },
            {
              name: "value / defaultValue",
              type: "string",
              description:
                "The chosen option, controlled or not. A value outside the options checks none, such as a custom range.",
            },
            {
              name: "onValueChange",
              type: "(value) => void",
              description: "Called with the new choice.",
            },
            { name: "size", type: '"sm" | "md"', default: '"md"', description: "Height." },
            {
              name: "fullWidth",
              type: "boolean",
              default: "false",
              description: "Stretch to the container with equal options.",
            },
            {
              name: "disabled / name",
              type: "boolean · string",
              description: "Disable every option; submit the value with a native form.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "Built from native radio buttons in a radiogroup: Tab moves to the chosen option and arrow keys change it.",
          "Name the group with aria-label, aria-labelledby or a surrounding Field.",
          "The chosen option is raised on a surface and outlined in forced-colors mode, so it never depends on color alone.",
          "Use it for choices that apply at once. For a choice inside a form with a submit button, a RadioGroup or Select is often clearer.",
        ]}
      />
    </DocPage>
  );
}
