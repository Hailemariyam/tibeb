import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function TimelinePage() {
  return (
    <DocPage
      eyebrow="Data display"
      title="Timeline"
      description="Events in time order: an activity feed, an audit trail or the steps of a delivery."
    >
      <ImportSection code={`import { Timeline, TimelineItem } from "@tibeb-ui/data-display";`} />
      <Section
        title="Activity feed"
        description="Relative times such as “2 hours ago” show the exact time on hover and carry it in the time element. An avatar replaces the marker when a person acted; children add detail such as a comment."
      >
        <Example name="timeline/activity" />
      </Section>
      <Section
        title="Progress"
        description="status marks steps as complete, current or upcoming. The current step is announced as the current step."
      >
        <Example name="timeline/delivery" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="TimelineItem props"
          rows={[
            {
              name: "title / description",
              type: "ReactNode",
              description: "What happened, and any detail.",
            },
            { name: "time", type: "Date | string | number", description: "When it happened." },
            {
              name: "timeFormat",
              type: '"relative" | "absolute" | Intl.DateTimeFormatOptions',
              default: '"absolute"',
              description: "How the time is shown.",
            },
            {
              name: "tone",
              type: '"neutral" | "primary" | "success" | "warning" | "destructive" | "info"',
              description: "Color of the marker.",
            },
            {
              name: "icon / avatar",
              type: "ReactNode",
              description: "An icon in the marker, or an avatar instead of it.",
            },
            {
              name: "status",
              type: '"complete" | "current" | "upcoming"',
              description: "For progress timelines.",
            },
            {
              name: "statusLabels",
              type: "Partial<Record<status, string>>",
              description: "Words read before each title: “Completed: …”.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "The timeline is an ordered list; name it with aria-label when the page has more than one.",
          "Markers are decorative. Status is read as words, and shown by icon and outline as well as color.",
          "Times use the time element with a machine-readable dateTime.",
        ]}
      />
    </DocPage>
  );
}
