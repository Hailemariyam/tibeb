import { MessageResponse, Sources } from "@tibeb-ui/ai";

export default function SourcesExample() {
  return (
    <div className="grid w-full max-w-2xl gap-3">
      <MessageResponse>
        {
          "Ethiopia exported more washed Sidama this quarter than last, and **prices rose 2.4%** this week."
        }
      </MessageResponse>
      <Sources
        defaultOpen
        sources={[
          {
            title: "Export price board, 21 December",
            href: "https://example.org/coffee/prices/2026-12-21",
            description: "Daily FOB prices by region, grade and process.",
          },
          {
            title: "Quarterly export volumes",
            href: "https://example.com/reports/q4",
            description: "Bags shipped through Djibouti by region.",
          },
          { title: "Exchange rates", href: "https://example.com/rates/etb" },
        ]}
      />
      <Sources
        label={(count) => <span lang="am">{count} ምንጮች ተጠቅሟል</span>}
        sources={[
          { title: "Warehouse stock", href: "https://example.org/warehouse/hawassa" },
          { title: "Vessel calendar", href: "https://example.com/ships/djibouti" },
        ]}
      />
    </div>
  );
}
