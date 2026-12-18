import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function SwitchPage() {
  return (
    <DocPage
      eyebrow="Forms"
      title="Switch"
      description="Turns a setting on or off with immediate effect."
    >
      <ImportSection code={`import { Switch } from "@tibeb-ui/ui";`} />
      <Section title="Settings list">
        <Example name="switch/settings" />
      </Section>
      <Section title="Sizes and states">
        <Example name="switch/sizes" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="Switch props"
          rows={[
            { name: "checked", type: "boolean", description: "Controlled state." },
            {
              name: "defaultChecked",
              type: "boolean",
              description: "Initial state when uncontrolled.",
            },
            {
              name: "onCheckedChange",
              type: "(checked: boolean) => void",
              description: "Called when the user toggles the switch.",
            },
            { name: "size", type: '"sm" | "md"', default: '"md"', description: "Track size." },
            {
              name: "invalid",
              type: "boolean",
              default: "false",
              description: "Sets aria-invalid and a destructive outline.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "Renders role=switch with aria-checked; Space and Enter toggle it.",
          "Use a switch when the change applies immediately. For choices submitted with a form, use a Checkbox.",
          "The off track uses the input color, which meets 3:1 contrast against the page in every preset.",
        ]}
      />
    </DocPage>
  );
}
