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

export function NativeSelectPage() {
  return (
    <DocPage
      eyebrow="Forms"
      title="Native select"
      description="The browser's own select, styled to match TIBEB's fields. It opens the phone's picker, works before JavaScript loads and handles long lists."
    >
      <ImportSection
        code={`import { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from "@tibeb-ui/ui";`}
      />
      <Section
        title="Region picker"
        description="A Field labels and describes it. A disabled first option with an empty value works as a placeholder and shows muted until a region is chosen."
      >
        <Example name="native-select/region" />
      </Section>
      <Section title="When to choose it over Select">
        <Prose>
          <p>
            <a href={href("/components/select")}>Select</a> draws its own list, so it can match your
            brand down to each option and hold icons or descriptions. NativeSelect hands the list to
            the browser, which is the better choice when:
          </p>
          <ul className="list-disc space-y-2 ps-6">
            <li>
              Most people fill the form on a phone. iOS and Android open their own wheel or sheet,
              which is large, familiar and easy to scroll with a thumb.
            </li>
            <li>
              The form must work without JavaScript, or before it loads: a server-rendered checkout
              or a sign-up page on a slow connection. It submits with <InlineCode>name</InlineCode>{" "}
              like any form field.
            </li>
            <li>
              The list is long (regions, countries, years). Native lists are fast with hundreds of
              options and let people type letters to jump.
            </li>
          </ul>
          <p>
            Options can only be plain text. For search inside the list, use a{" "}
            <a href={href("/components/combobox")}>Combobox</a>.
          </p>
        </Prose>
      </Section>
      <Section
        title="Option groups"
        description="NativeSelectOptGroup labels a set of options; the label is announced with them. Mark options in other scripts with lang."
      >
        <Example name="native-select/groups" />
      </Section>
      <Section
        title="Sizes"
        description="sm, md and lg match the heights of Input and Button, and follow the theme's density."
      >
        <Example name="native-select/sizes" />
      </Section>
      <Section
        title="Invalid and disabled"
        description="A Field with an error marks the select invalid and links the message. A disabled Field dims the select and its chevron."
      >
        <Example name="native-select/states" />
      </Section>
      <Section
        title="Props"
        description="NativeSelect also accepts every native select attribute; the options and groups accept theirs."
      >
        <PropsTable
          caption="NativeSelect props"
          rows={[
            {
              name: "size",
              type: '"sm" | "md" | "lg"',
              default: '"md"',
              description:
                "Control height and text size. Use htmlSize for the native size attribute.",
            },
            {
              name: "invalid",
              type: "boolean",
              default: "false",
              description:
                "Sets aria-invalid and the destructive border. A Field with an error sets it.",
            },
            {
              name: "className",
              type: "string",
              description:
                "Classes for the wrapper that holds the select and its chevron, so width classes size the whole control.",
            },
            {
              name: "selectClassName",
              type: "string",
              description: "Classes for the select element itself.",
            },
            {
              name: "value / defaultValue / onChange",
              type: "string · ChangeEvent",
              description: "Controlled or uncontrolled, as for any native select.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "It is a real select: screen readers announce it as a combo box or pop-up button with its value, and keyboard use (arrow keys, typing to jump, Space or Enter to open) is the browser's.",
          "Label it with a Field, a Label with htmlFor or an aria-label. Inside a Field the description and error are linked with aria-describedby.",
          "The chevron is decorative and ignores the pointer, so clicks anywhere open the list.",
          "Option colors are set explicitly, so the open list stays readable in dark mode.",
        ]}
      />
    </DocPage>
  );
}
