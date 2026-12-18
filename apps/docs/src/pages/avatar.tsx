import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function AvatarPage() {
  return (
    <DocPage
      eyebrow="Data display"
      title="Avatar"
      description="A picture of a person or organization with a fallback for loading and missing images."
    >
      <ImportSection
        code={`import { Avatar, AvatarFallback, AvatarGroup, AvatarImage, getInitials } from "@tibeb-ui/ui";`}
      />
      <Section
        title="Sizes and fallbacks"
        description="getInitials works with any script, including Ge'ez."
      >
        <Example name="avatar/basic" />
      </Section>
      <Section title="Group">
        <Example name="avatar/group" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="Avatar props"
          rows={[
            {
              name: "size",
              type: '"xs" | "sm" | "md" | "lg" | "xl"',
              default: '"md"',
              description: "24px to 64px.",
            },
            {
              name: "shape",
              type: '"circle" | "square"',
              default: '"circle"',
              description: "Square suits organizations and products.",
            },
          ]}
        />
        <PropsTable
          caption="AvatarFallback props"
          rows={[
            {
              name: "delayMs",
              type: "number",
              description:
                "Wait before showing the fallback, to avoid a flash on fast connections.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          <>
            Give <InlineCode>AvatarImage</InlineCode> the person&apos;s name as alt text when the
            avatar stands alone, or <InlineCode>alt=&quot;&quot;</InlineCode> when the name is shown
            next to it.
          </>,
          "Fallback text uses the muted colors, which meet AA contrast.",
          "Hide decorative avatar groups with aria-hidden and state the members in text.",
        ]}
      />
    </DocPage>
  );
}
