import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function AvatarPage() {
  return (
    <DocPage
      eyebrow="Data display"
      title="Avatar"
      description="A picture of a person or organization, with initials in any script while the image loads or when it is missing."
    >
      <ImportSection
        code={`import { Avatar, AvatarFallback, AvatarGroup, AvatarImage, getInitials } from "@tibeb-ui/ui";`}
      />
      <Section
        title="Members list"
        description="An image with initials behind it, and fallbacks tinted with the theme's soft colors. getInitials takes the first and last word in any script, so ሰላም ተስፋዬ becomes ሰተ; mark Amharic with lang=am."
      >
        <Example name="avatar/basic" />
      </Section>
      <Section
        title="Sizes and shapes"
        description="Five sizes from 24px to 64px. Square avatars suit organizations, products and cooperatives."
      >
        <Example name="avatar/sizes" />
      </Section>
      <Section
        title="Group"
        description="AvatarGroup overlaps avatars with a ring in the page color between them. Show the first few and a count, and say who they are in text beside the group."
      >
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
          "Fallback text uses the muted colors, or a soft and emphasis pair from the theme, both of which meet AA contrast in every preset.",
          "Initials in Ge'ez script need lang=am on the fallback so screen readers pronounce them in Amharic.",
          "Hide decorative avatar groups with aria-hidden and state the members in text.",
        ]}
      />
    </DocPage>
  );
}
