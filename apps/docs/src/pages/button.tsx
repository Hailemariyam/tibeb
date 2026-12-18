import { CodeBlock, InlineCode } from "../components/code-block.js";
import { DocPage, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function ButtonPage() {
  return (
    <DocPage
      eyebrow="Actions"
      title="Button"
      description="Triggers an action. Supports nine variants, density-aware sizes, icons, a focus-preserving loading state and rendering as a link."
    >
      <Section title="Import">
        <CodeBlock label="Import" code={`import { Button } from "@tibeb-ui/ui";`} />
      </Section>

      <Section title="Variants" description="Use one primary button per view for the main action.">
        <Example name="button/variants" />
      </Section>

      <Section
        title="Sizes"
        description="Heights follow the theme density. Icon-only buttons need an aria-label."
      >
        <Example name="button/sizes" />
      </Section>

      <Section title="Icons">
        <Example name="button/icons" />
      </Section>

      <Section
        title="Loading and disabled"
        description="A loading button stays focusable, sets aria-busy and ignores clicks and form submission, so keyboard users never lose their place."
      >
        <Example name="button/loading" />
      </Section>

      <Section
        title="As a link"
        description={
          <>
            Use <InlineCode>asChild</InlineCode> to give another element button styling. Navigation
            should be a link, not a button.
          </>
        }
      >
        <Example name="button/as-link" />
      </Section>

      <Section title="Props" description="Also accepts every native button attribute.">
        <PropsTable
          caption="Button props"
          rows={[
            {
              name: "variant",
              type: '"primary" | "secondary" | "accent" | "outline" | "soft" | "ghost" | "link" | "destructive" | "inverse"',
              default: '"primary"',
              description: "Visual style. Inverse is for actions on a primary-colored panel.",
            },
            {
              name: "size",
              type: '"sm" | "md" | "lg" | "icon-sm" | "icon" | "icon-lg"',
              default: '"md"',
              description: "Height and padding, tied to the theme density.",
            },
            {
              name: "fullWidth",
              type: "boolean",
              default: "false",
              description: "Stretch to the container width.",
            },
            {
              name: "loading",
              type: "boolean",
              default: "false",
              description: "Show a spinner, set aria-busy and ignore activation.",
            },
            {
              name: "loadingText",
              type: "ReactNode",
              description: "Label shown while loading. Ignored with asChild.",
            },
            {
              name: "startIcon",
              type: "ReactNode",
              description: "Icon before the label. Replaced by the spinner while loading.",
            },
            {
              name: "endIcon",
              type: "ReactNode",
              description: "Icon after the label. Hidden while loading.",
            },
            {
              name: "asChild",
              type: "boolean",
              default: "false",
              description: "Render the single child element with button styling and behavior.",
            },
            {
              name: "type",
              type: '"button" | "submit" | "reset"',
              default: '"button"',
              description: "Defaults to button so it never submits a form by accident.",
            },
          ]}
        />
      </Section>

      <Section title="Accessibility">
        <ul className="max-w-content list-disc space-y-2 ps-6">
          <li>
            Renders a native <InlineCode>{"<button>"}</InlineCode>: Enter and Space activate it.
          </li>
          <li>
            The focus ring uses the theme <InlineCode>ring</InlineCode> color, which is checked for
            3:1 contrast.
          </li>
          <li>
            Icon-only buttons must have an <InlineCode>aria-label</InlineCode>.
          </li>
          <li>
            Disabled links rendered with <InlineCode>asChild</InlineCode> get{" "}
            <InlineCode>aria-disabled</InlineCode> and leave the tab order.
          </li>
          <li>Transitions are removed when the user prefers reduced motion.</li>
        </ul>
      </Section>
    </DocPage>
  );
}
