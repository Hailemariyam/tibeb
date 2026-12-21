import { BlockPreview } from "../components/block-preview.js";
import {
  AccessibilityNotes,
  DocPage,
  ImportSection,
  Prose,
  Section,
} from "../components/doc-page.js";
import { PropsTable } from "../components/props-table.js";

export function CompanyBlocksPage() {
  return (
    <DocPage
      eyebrow="Blocks"
      title="Company and portfolio"
      description="Blocks for about pages and studios: the team, a history timeline and a filterable portfolio of work."
    >
      <Prose>
        <p>
          Three blocks for the people and the work behind a product: who you are, how you got here
          and what you have made. Each preview is live. Pick Desktop, Tablet or Phone, or drag the
          handle beside it, and the block lays itself out for that width; Code shows the exact
          source.
        </p>
      </Prose>
      <ImportSection
        code={`import { MilestonesSection, PortfolioSection, TeamSection } from "@tibeb-ui/blocks";`}
      />
      <BlockPreview
        name="blocks/team"
        title="Team"
        description="Photos, or initials when there is no photo. Links are named with the person, like “Mahlet Girma: Profile”."
      />
      <BlockPreview
        name="blocks/milestones"
        title="History"
        description="Dated milestones, oldest first, on a timeline that moves the date beside the text when there is room."
      />
      <BlockPreview
        name="blocks/portfolio"
        title="Portfolio"
        description="Projects with their client, kind of work and results. Filters appear when there is more than one kind; control them to keep the choice in the URL."
      />
      <Section title="Props">
        <PropsTable
          caption="TeamSection members"
          rows={[
            { name: "name / role", type: "string", description: "Who they are." },
            { name: "photoSrc", type: "string", description: "Decorative next to the name." },
            { name: "bio", type: "ReactNode", description: "A line about them." },
            { name: "links", type: "{ label, href, icon }[]", description: "Icon links." },
          ]}
        />
        <PropsTable
          caption="PortfolioSection items"
          rows={[
            { name: "title / href", type: "string", description: "The project and its page." },
            {
              name: "category",
              type: "string",
              description: "The kind of work, used by the filters.",
            },
            { name: "client / summary", type: "string", description: "Context." },
            { name: "results", type: "string[]", description: "Outcomes in a few words." },
            { name: "cover", type: "ReactNode", description: "A decorative image." },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "Portfolio filters are toggle buttons with a pressed state, and the number of projects shown is announced.",
          "Each project card is one link named by the project title.",
        ]}
      />
    </DocPage>
  );
}
