import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function SwitchPage() {
  return (
    <DocPage
      eyebrow="Forms"
      title="Switch"
      description="A toggle for a setting that takes effect as soon as it is flipped, such as a notification or a security option."
    >
      <ImportSection code={`import { Switch } from "@tibeb-ui/ui";`} />
      <Section
        title="Settings list"
        description="Each row is a Field, so the label names the switch and the description is read with it. The switch sits at the end of the row, where people look for it in settings."
      >
        <Example name="switch/settings" />
      </Section>
      <Section
        title="Choice card"
        description="Wrap the text and the switch in a Label to make the whole card clickable. has-data-[state=checked] tints the card while the setting is on."
      >
        <Example name="switch/card" />
      </Section>
      <Section
        title="Sizes and states"
        description="A horizontal Field puts the switch before its label. A disabled Field dims the label too; a Field with an error outlines the switch and reads the message."
      >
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
            {
              name: "disabled / required",
              type: "boolean",
              description: "Native form behavior. Inside a Field these come from the Field.",
            },
            {
              name: "name / value",
              type: "string",
              default: '— / "on"',
              description: "Submits the value with a native form while the switch is on.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "Renders role=switch with aria-checked; Space and Enter toggle it.",
          "Use a switch when the change applies immediately. For choices submitted with a form, use a Checkbox.",
          "The off track uses the input color, which meets 3:1 contrast against the page in every preset; the thumb's position shows the state without color.",
          "The pointer target is at least 24 pixels tall, without changing the visual size.",
          "In forced-colors mode the track is outlined and the thumb drawn in the text color, so the state stays visible.",
        ]}
      />
    </DocPage>
  );
}
