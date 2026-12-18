import { PortfolioSection } from "@tibeb-ui/blocks";
import { LinkProvider } from "@tibeb-ui/ui";
import { Cover, PreviewLink } from "../website/kuraz-content";

export default function PortfolioExample() {
  return (
    <LinkProvider linkComponent={PreviewLink}>
      <PortfolioSection
        className="rounded-lg border"
        eyebrow="Selected work"
        title="Projects we're proud of"
        items={[
          {
            id: "teff",
            title: "A marketplace app for teff farmers",
            href: "/work/teff-market",
            client: "Gebere Co-op",
            category: "Mobile app",
            summary: "Farmers list harvests and get paid by mobile money.",
            results: ["3× orders", "40,000 farmers"],
            cover: <Cover tone="success" pattern="cards" />,
          },
          {
            id: "coffee",
            title: "An identity for single-origin coffee",
            href: "/work/yirga-coffee",
            client: "Yirga Roasters",
            category: "Branding",
            summary: "Packaging and a visual system for 14 origins.",
            cover: <Cover tone="warning" pattern="circles" />,
          },
          {
            id: "clinic",
            title: "Booking for a network of clinics",
            href: "/work/clinic-booking",
            client: "Harar Health",
            category: "Web app",
            summary: "Appointments, reminders and records for 22 clinics.",
            results: ["−60% no-shows"],
            cover: <Cover tone="info" pattern="bars" />,
          },
          {
            id: "bank",
            title: "Onboarding for a digital bank",
            href: "/work/abay-onboarding",
            client: "Abay Bank",
            category: "Mobile app",
            summary: "Open an account in eight minutes, without a branch visit.",
            results: ["8 min to open"],
            cover: <Cover tone="primary" pattern="cards" />,
          },
          {
            id: "festival",
            title: "A festival's visual language",
            href: "/work/timket-festival",
            client: "Gondar Arts",
            category: "Branding",
            summary: "Posters, signage and a type family drawn for Ge'ez and Latin.",
            cover: <Cover tone="accent" pattern="circles" />,
          },
        ]}
      />
    </LinkProvider>
  );
}
