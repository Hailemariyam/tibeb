import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function TogglePage() {
  return (
    <DocPage
      eyebrow="Actions"
      title="Toggle"
      description="A button that stays on or off, such as Bold in an editor or Save on a listing."
    >
      <ImportSection code={`import { Toggle } from "@tibeb-ui/ui";`} />
      <Section
        title="Formatting toolbar"
        description={
          <>
            Icon-only toggles render square and need an <InlineCode>aria-label</InlineCode>; a
            Tooltip with the same text helps pointer users. For a row whose items should share
            arrow-key navigation, use a Toggle group.
          </>
        }
      >
        <Example name="toggle/toolbar" />
      </Section>
      <Section
        title="Variants and sizes"
        description="The default toggle is quiet until pressed; outline sits on a raised surface. Heights match buttons and inputs of the same size and follow the theme density."
      >
        <Example name="toggle/variants" />
      </Section>
      <Section
        title="Changing label"
        description="Text may change with the state when both words name the same thing, such as Save and Saved. Never flip it to the opposite, like Mute and Unmute: screen readers also announce “pressed”, so the pair reads as its reverse."
      >
        <Example name="toggle/bookmark" />
      </Section>
      <Section title="Props" description="Also accepts every native button attribute.">
        <PropsTable
          caption="Toggle props"
          rows={[
            {
              name: "pressed / defaultPressed",
              type: "boolean",
              default: "false",
              description: "Whether the toggle is on, controlled or not.",
            },
            {
              name: "onPressedChange",
              type: "(pressed: boolean) => void",
              description: "Called with the new state. Plays the “select” sound when enabled.",
            },
            {
              name: "variant",
              type: '"default" | "outline"',
              default: '"default"',
              description: "Transparent until pressed, or bordered on a surface.",
            },
            {
              name: "size",
              type: '"sm" | "md" | "lg"',
              default: '"md"',
              description: "Height, matching buttons. Icon-only toggles are square at every size.",
            },
            { name: "disabled", type: "boolean", default: "false", description: "Ignore presses." },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "A native button with aria-pressed: Tab focuses it, Space or Enter flips it, and screen readers announce “pressed” or “not pressed”.",
          "Name icon-only toggles with aria-label, describing the effect (“Bold”), not the icon.",
          "The pressed fill is deeper than the hover fill, so hovering never looks like pressing, and pressed toggles get an outline in forced-colors mode.",
          "Several toggles that act on the same thing belong in a Toggle group, which adds arrow-key navigation and a group name.",
        ]}
      />
    </DocPage>
  );
}
