import { TeamSection } from "@tibeb-ui/blocks";
import { LinkProvider } from "@tibeb-ui/ui";
import { PenLine, UserRound } from "lucide-react";
import { PreviewLink } from "../website/kuraz-content";

export default function TeamExample() {
  return (
    <LinkProvider linkComponent={PreviewLink}>
      <TeamSection
        className="rounded-lg border"
        eyebrow="Meskel Studio"
        title="A small team, on purpose"
        description="Seven designers and engineers. Every project has a partner from start to finish."
        columns={4}
        members={[
          {
            name: "Mahlet Girma",
            role: "Founder, design director",
            links: [
              { label: "Profile", href: "/team/mahlet", icon: <UserRound /> },
              { label: "Writing", href: "/journal/mahlet", icon: <PenLine /> },
            ],
          },
          { name: "Yonas Alemu", role: "Engineering lead" },
          { name: "Bethel Assefa", role: "Brand designer" },
          { name: "Samuel Tadesse", role: "Product designer" },
        ]}
      />
    </LinkProvider>
  );
}
