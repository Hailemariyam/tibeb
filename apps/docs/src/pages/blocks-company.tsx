import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function CompanyBlocksPage() {
  return (
    <DocPage
      eyebrow="Blocks"
      title="Company and portfolio"
      description="Blocks for about pages and studios: the team, a history timeline and a filterable portfolio of work."
    >
      <ImportSection
        code={`import { MilestonesSection, PortfolioSection, TeamSection } from "@tibeb-ui/blocks";`}
      />
      <Section
        title="Team"
        description="Photos, or initials when there is no photo. Links are named with the person, like “Mahlet Girma: Profile”."
      >
        <Example name="blocks/team" className="block p-0 sm:p-0" />
      </Section>
      <Section
        title="History"
        description="Dated milestones, oldest first, on a timeline that moves the date beside the text when there is room."
      >
        <Example name="blocks/milestones" className="block p-0 sm:p-0" />
      </Section>
      <Section
        title="Portfolio"
        description="Projects with their client, kind of work and results. Filters appear when there is more than one kind; control them to keep the choice in the URL."
      >
        <Example name="blocks/portfolio" className="block p-0 sm:p-0" />
      </Section>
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
