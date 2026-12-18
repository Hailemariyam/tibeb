import { PricingSection, type PricingPlan } from "@tibeb-ui/blocks";
import { toast } from "@tibeb-ui/feedback";
import { LinkProvider, type LinkComponentProps } from "@tibeb-ui/ui";
import { useState } from "react";

// In your app this is your router's link. Here it shows where each link goes instead of leaving.
function PreviewLink({ href, onClick, children, ...props }: LinkComponentProps) {
  return (
    <a
      href={href}
      onClick={(event) => {
        onClick?.(event);
        event.preventDefault();
        toast.info(`Opens ${href}`);
      }}
      {...props}
    >
      {children}
    </a>
  );
}

const plans: PricingPlan[] = [
  {
    id: "hobby",
    name: "Hobby",
    description: "Side projects and learning.",
    prices: { monthly: 0, yearly: 0 },
    features: ["1 app", "512 MB memory", "Community support"],
    action: { label: "Deploy free", href: "/signup" },
  },
  {
    id: "pro",
    name: "Pro",
    description: "Production apps with real traffic.",
    prices: { monthly: 24, yearly: 19 },
    highlighted: true,
    badge: "Most popular",
    features: ["10 apps", "4 GB memory", "Daily backups", "Email support"],
    action: { label: "Start Pro", href: "/signup?plan=pro" },
  },
  {
    id: "team",
    name: "Team",
    description: "Shared projects and roles.",
    prices: { monthly: 79, yearly: 64 },
    priceNote: "Includes 5 seats",
    features: ["Unlimited apps", "16 GB memory", "Preview environments", "Priority support"],
    action: { label: "Start Team", href: "/signup?plan=team" },
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "Dedicated hardware in Addis Ababa.",
    prices: { monthly: null, yearly: null },
    customPrice: "Custom",
    features: ["Private network", "99.99% uptime SLA", "Local data residency"],
    action: {
      label: "Contact sales",
      onSelect: (plan, period) => toast.info(`Sales form for ${plan.name}, billed ${period}`),
    },
  },
];

export default function PricingExample() {
  // Controlled, so the rest of the page (or the URL) can know the chosen period.
  const [period, setPeriod] = useState("yearly");
  return (
    <LinkProvider linkComponent={PreviewLink}>
      <PricingSection
        className="rounded-lg border"
        eyebrow="Entoto Cloud"
        title="Hosting that grows with your app"
        description="Servers in Addis Ababa and Nairobi. Pay in dollars or birr."
        currency="USD"
        locale="en-US"
        plans={plans}
        periods={[
          { id: "monthly", label: "Monthly", suffix: "/ month" },
          {
            id: "yearly",
            label: "Yearly",
            suffix: "/ month, billed yearly",
            note: "2 months free",
          },
        ]}
        period={period}
        onPeriodChange={setPeriod}
        footer={`Showing ${period} prices. Taxes are added at checkout.`}
      />
    </LinkProvider>
  );
}
