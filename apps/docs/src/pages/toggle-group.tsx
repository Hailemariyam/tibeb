import { InlineCode } from "../components/code-block.js";
import {
  AccessibilityNotes,
  DocPage,
  ImportSection,
  Prose,
  Section,
} from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";
import { href } from "../router.js";

export function ToggleGroupPage() {
  return (
    <DocPage
      eyebrow="Actions"
      title="Toggle group"
      description="A row of toggle buttons that share a style and arrow-key navigation: one choice, or several independent switches."
    >
      <ImportSection code={`import { ToggleGroup, ToggleGroupItem } from "@tibeb-ui/ui";`} />
      <Section
        title="Editor toolbar"
        description={
          <>
            Alignment uses <InlineCode>type="single"</InlineCode> and ignores the empty value a
            second press sends, so one option always stays chosen. Formatting uses{" "}
            <InlineCode>type="multiple"</InlineCode>, where each item switches on its own.
          </>
        }
      >
        <Example name="toggle-group/editor" />
      </Section>
      <Section
        title="Attached or spaced"
        description={
          <>
            With the default <InlineCode>spacing</InlineCode> of 0 the items join into one bar with
            shared borders and rounded outer corners. A positive value, in spacing steps, separates
            them. Corners and arrow keys follow the reading direction.
          </>
        }
      >
        <Example name="toggle-group/attached" />
      </Section>
      <Section
        title="Vertical"
        description="With orientation vertical the items stack and Up and Down arrows move between them."
      >
        <Example name="toggle-group/vertical" />
      </Section>
      <Section
        title="Filter bar"
        description="A spaced single group filters a list in place. Classes on an item, such as rounded-full, override the shared style."
      >
        <Example name="toggle-group/filter" />
      </Section>
      <Section title="Toggle group, segmented control or tabs?">
        <Prose>
          <p>
            A toggle group is a toolbar of buttons: arrow keys move focus without changing anything,
            and Space or Enter presses. It suits settings that apply at once, especially several on
            or off switches. It has no form value.
          </p>
          <p>
            A <a href={href("/components/segmented-control")}>Segmented control</a> is made of
            native radio buttons: arrow keys change the choice right away, one option is always
            chosen, it submits with a form and works inside a Field. Prefer it for a single choice
            in a form or a settings panel.
          </p>
          <p>
            <a href={href("/components/tabs")}>Tabs</a> switch between panels of content. Use them
            when each option shows a different section, not when it changes a setting.
          </p>
        </Prose>
      </Section>
      <Section title="Props">
        <PropsTable
          caption="ToggleGroup props"
          rows={[
            {
              name: "type",
              type: '"single" | "multiple"',
              description: "One choice (a string value) or any number (a string array). Required.",
            },
            {
              name: "value / defaultValue",
              type: "string | string[]",
              description:
                'Pressed items, controlled or not. A single group sends "" when cleared.',
            },
            {
              name: "onValueChange",
              type: "(value) => void",
              description: "Called with the new value. Items play the “select” sound when enabled.",
            },
            {
              name: "variant / size",
              type: '"default" | "outline" · "sm" | "md" | "lg"',
              default: '"default" · "md"',
              description: "Shared with every item; an item's own prop wins.",
            },
            {
              name: "spacing",
              type: "number",
              default: "0",
              description: "Gap in spacing steps. 0 joins the items into one bar.",
            },
            {
              name: "orientation",
              type: '"horizontal" | "vertical"',
              default: '"horizontal"',
              description: "Layout and the arrow keys that move focus.",
            },
            {
              name: "disabled / loop / rovingFocus",
              type: "boolean",
              default: "false · true · true",
              description: "Disable every item; wrap focus at the ends; arrow-key navigation.",
            },
          ]}
        />
        <PropsTable
          caption="ToggleGroupItem props"
          rows={[
            {
              name: "value",
              type: "string",
              description: "Identifies the item in the group's value. Required.",
            },
            {
              name: "variant / size",
              type: "as on ToggleGroup",
              description: "Override the group's style for this item.",
            },
            {
              name: "disabled",
              type: "boolean",
              default: "false",
              description: "Skip and ignore.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "Tab moves into the group and out again; arrow keys move between items, following the reading direction and orientation.",
          "A single group is announced as a radio group with checked items; a multiple group as a toolbar of pressed or not pressed buttons.",
          "Name the group with aria-label and give icon-only items an aria-label.",
          "The pressed fill is deeper than the hover fill, and pressed items get an outline in forced-colors mode.",
        ]}
      />
    </DocPage>
  );
}
