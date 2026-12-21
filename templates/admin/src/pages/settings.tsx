import { DashboardLink, DashboardPage } from "@tibeb-ui/dashboard";
import { cn } from "@tibeb-ui/utils";
import {
  BellRing,
  Blocks,
  CreditCard,
  Palette,
  ShieldCheck,
  Store,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import type { SettingsSection } from "../router.js";
import { AppearanceSettings } from "./settings/appearance.js";
import { BillingSettings } from "./settings/billing.js";
import { GeneralSettings } from "./settings/general.js";
import { IntegrationSettings } from "./settings/integrations.js";
import { NotificationSettings } from "./settings/notifications.js";
import { ProfileSettings } from "./settings/profile.js";
import { SecuritySettings } from "./settings/security.js";

const sections: Record<
  SettingsSection,
  { label: string; icon: LucideIcon; description: string; hint: string }
> = {
  general: {
    label: "General",
    icon: Store,
    description: "The atelier's name, contact details and region.",
    hint: "Store details",
  },
  profile: {
    label: "Profile",
    icon: UserRound,
    description: "How you appear to the team and in the activity feed.",
    hint: "Your name and photo",
  },
  security: {
    label: "Security",
    icon: ShieldCheck,
    description: "Your password, two-factor authentication and signed-in devices.",
    hint: "Password and 2FA",
  },
  notifications: {
    label: "Notifications",
    icon: BellRing,
    description: "Choose what reaches you, and where.",
    hint: "Email, push and SMS",
  },
  appearance: {
    label: "Appearance",
    icon: Palette,
    description: "Theme, layout and density. Changes apply at once.",
    hint: "Theme and layout",
  },
  billing: {
    label: "Billing",
    icon: CreditCard,
    description: "Your plan, usage, payment method and invoices.",
    hint: "Plan and invoices",
  },
  integrations: {
    label: "Integrations",
    icon: Blocks,
    description: "Payments, delivery and the tools the atelier works with.",
    hint: "Payments and webhooks",
  },
};

const order = Object.keys(sections) as SettingsSection[];

function SectionContent({ section }: { section: SettingsSection }) {
  switch (section) {
    case "general":
      return <GeneralSettings />;
    case "profile":
      return <ProfileSettings />;
    case "security":
      return <SecuritySettings />;
    case "notifications":
      return <NotificationSettings />;
    case "appearance":
      return <AppearanceSettings />;
    case "billing":
      return <BillingSettings />;
    case "integrations":
      return <IntegrationSettings />;
  }
}

/** Settings in sections, with a section list beside them (above them on narrow screens). */
export function SettingsPage({ section }: { section: SettingsSection }) {
  const current = sections[section];
  return (
    <DashboardPage title={current.label} description={current.description}>
      <div className="grid items-start gap-6 @3xl/page:grid-cols-[15rem_minmax(0,1fr)] @3xl/page:gap-8">
        <nav
          aria-label="Settings"
          className="-mx-1 overflow-x-auto px-1 pb-1 @3xl/page:sticky @3xl/page:top-0 @3xl/page:overflow-visible"
        >
          <ul className="flex gap-1 @3xl/page:grid">
            {order.map((key) => {
              const item = sections[key];
              const Icon = item.icon;
              const active = key === section;
              return (
                <li key={key} className="shrink-0">
                  <DashboardLink
                    href={`/settings/${key}`}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm whitespace-nowrap outline-none transition-colors",
                      "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
                      active
                        ? "bg-primary-soft font-medium text-primary-emphasis"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "grid size-8 shrink-0 place-items-center rounded-md border transition-colors",
                        active
                          ? "border-primary/30 bg-surface text-primary-emphasis"
                          : "bg-surface group-hover:text-foreground",
                      )}
                    >
                      <Icon className="size-4" />
                    </span>
                    <span className="grid">
                      <span>{item.label}</span>
                      <span className="hidden text-xs font-normal text-muted-foreground @3xl/page:block">
                        {item.hint}
                      </span>
                    </span>
                  </DashboardLink>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="grid min-w-0 gap-6">
          <SectionContent section={section} />
        </div>
      </div>
    </DashboardPage>
  );
}
