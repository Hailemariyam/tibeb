import {
  CtaSection,
  FeatureSection,
  HeroSection,
  MilestonesSection,
  StatsSection,
  TeamSection,
} from "@tibeb-ui/blocks";
import { Button, Link, LinkProvider } from "@tibeb-ui/ui";
import { Handshake, Lightbulb, ShieldCheck, Smartphone, UserRound } from "lucide-react";
import { PreviewLink } from "./kuraz-content";

export default function AboutExample() {
  return (
    <LinkProvider linkComponent={PreviewLink}>
      <div className="w-full">
        <HeroSection
          eyebrow="About Kuraz"
          title="We help businesses get paid for their work"
          description="Kuraz started in 2019 in a shared office in Bole, after our founders spent a month chasing one invoice. Today 12,000 businesses in four countries use it."
        />
        <StatsSection
          tone="muted"
          title="Kuraz in numbers"
          stats={[
            { value: "12,000", label: "Businesses" },
            { value: "ETB 1.8B", label: "Invoiced in 2026" },
            { value: "4", label: "Countries" },
            { value: "48", label: "People on the team" },
          ]}
        />
        <FeatureSection
          eyebrow="What we believe"
          title="Our values"
          columns={2}
          features={[
            {
              icon: <Smartphone />,
              title: "Built for the phone in your pocket",
              description: "Most of our customers run their business from a phone. So do we.",
            },
            {
              icon: <ShieldCheck />,
              title: "Your money, handled with care",
              description: "Licensed partners, audited every year, and no surprises in fees.",
            },
            {
              icon: <Handshake />,
              title: "Fair to both sides",
              description: "Reminders that keep relationships, not just collect payments.",
            },
            {
              icon: <Lightbulb />,
              title: "Simple beats clever",
              description: "If a feature needs a manual, we haven't finished it.",
            },
          ]}
        />
        <MilestonesSection
          tone="muted"
          eyebrow="Our story"
          title="From one invoice to 12,000 businesses"
          milestones={[
            {
              date: "2019",
              title: "Founded in Addis Ababa",
              description: "Hanna and Dawit build the first version for 30 shops on Bole Road.",
            },
            {
              date: "2021",
              title: "Mobile money payments",
              description: "Customers can pay an invoice from their phone in two taps.",
            },
            {
              date: "2023",
              title: "Kenya and Rwanda",
              description: "An office in Nairobi and local tax rules for both countries.",
            },
            {
              date: "2026",
              title: "Payouts in two hours",
              description: "Same-day settlement to every major bank.",
            },
          ]}
        />
        <TeamSection
          eyebrow="Leadership"
          title="The people who run Kuraz"
          members={[
            {
              name: "Hanna Tesfaye",
              role: "Co-founder, CEO",
              bio: "Ran her family's printing business for eight years.",
              links: [{ label: "Profile", href: "/team/hanna", icon: <UserRound /> }],
            },
            {
              name: "Dawit Haile",
              role: "Co-founder, CTO",
              bio: "Built payment systems for two banks.",
              links: [{ label: "Profile", href: "/team/dawit", icon: <UserRound /> }],
            },
            { name: "Selam Bekele", role: "Head of product" },
            { name: "Liya Mekonnen", role: "Head of customer success" },
          ]}
        />
        <CtaSection
          title="Come build it with us"
          description="We're hiring engineers, designers and customer success managers."
          actions={
            <Button asChild size="lg" variant="inverse">
              <Link unstyled href="/careers">
                See open positions
              </Link>
            </Button>
          }
        />
      </div>
    </LinkProvider>
  );
}
