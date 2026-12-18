import { SettingsPage, type SettingsSectionLink } from "@tibeb-ui/pages";
import { Link, LinkProvider } from "@tibeb-ui/ui";
import {
  BellRing,
  Building2,
  CircleUserRound,
  CreditCard,
  Globe,
  Palette,
  PlugZap,
  ShieldCheck,
} from "lucide-react";
import { useState, type ComponentType } from "react";
import AppearanceSettings from "./appearance";
import BillingSettings from "./billing";
import GeneralSettings from "./general";
import IntegrationSettings from "./integrations";
import NotificationSettings from "./notifications";
import PreferenceSettings from "./preferences";
import { PreviewLink } from "../website/kuraz-content";
import ProfileSettings from "./profile";
import SecuritySettings from "./security";

const sections: (SettingsSectionLink & { content: ComponentType })[] = [
  {
    id: "general",
    label: "General",
    hint: "Business details",
    description: "Your business as customers see it on invoices.",
    icon: <Building2 />,
    content: GeneralSettings,
  },
  {
    id: "profile",
    label: "Profile",
    hint: "Photo and contact",
    description: "How your teammates and customers see you.",
    icon: <CircleUserRound />,
    content: ProfileSettings,
  },
  {
    id: "security",
    label: "Security",
    hint: "Password and devices",
    description: "Keep your account yours.",
    icon: <ShieldCheck />,
    content: SecuritySettings,
  },
  {
    id: "notifications",
    label: "Notifications",
    hint: "Email, SMS and app",
    description: "Choose what reaches you, and where.",
    icon: <BellRing />,
    content: NotificationSettings,
  },
  {
    id: "appearance",
    label: "Appearance",
    hint: "Theme and invoice color",
    description: "How Kuraz and your invoices look.",
    icon: <Palette />,
    content: AppearanceSettings,
  },
  {
    id: "integrations",
    label: "Integrations",
    hint: "Payments and accounting",
    description: "Connect the tools your business already uses.",
    icon: <PlugZap />,
    content: IntegrationSettings,
  },
  {
    id: "billing",
    label: "Billing",
    hint: "Plan and invoices",
    description: "Your Kuraz plan, usage and payments.",
    icon: <CreditCard />,
    content: BillingSettings,
  },
  {
    id: "preferences",
    label: "Preferences",
    hint: "Language and calendar",
    description: "Language, time zone and calendar, just for you.",
    icon: <Globe />,
    content: PreferenceSettings,
  },
];

export default function KurazSettingsExample() {
  const [current, setCurrent] = useState("general");
  const section = sections.find((entry) => entry.id === current);

  return (
    <LinkProvider linkComponent={PreviewLink}>
      <SettingsPage
        title="Settings"
        description="Abol Coffee Roasters · Growth plan"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Settings" }]}
        sections={sections}
        current={current}
        onSectionChange={setCurrent}
        sectionActions={
          <Link href={`/help/settings/${current}`} className="text-sm">
            Help with {section?.label.toLowerCase()}
          </Link>
        }
      >
        {/* Sections stay mounted, so changes survive switching, as saved data would. */}
        {sections.map(({ id, content: Content }) => (
          <div key={id} hidden={id !== current} className="grid gap-6">
            <Content />
          </div>
        ))}
      </SettingsPage>
    </LinkProvider>
  );
}
