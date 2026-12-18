import { MilestonesSection } from "@tibeb-ui/blocks";

export default function MilestonesExample() {
  return (
    <MilestonesSection
      className="rounded-lg border"
      eyebrow="Since 2012"
      title="Our story"
      milestones={[
        { date: "2012", title: "Two designers, one borrowed desk" },
        {
          date: "2016",
          title: "Our first national brand",
          description: "A new identity for a coffee exporter, still in use today.",
        },
        {
          date: "2020",
          title: "Product design and engineering",
          description: "We start building the apps we design.",
        },
        { date: "2026", title: "Studio in Hawassa", description: "Our second home, by the lake." },
      ]}
    />
  );
}
