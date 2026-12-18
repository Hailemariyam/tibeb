import { toast } from "@tibeb-ui/feedback";
import { IntegrationList, type Integration } from "@tibeb-ui/pages";
import {
  BookOpenCheck,
  Calculator,
  Landmark,
  Mail,
  MessageSquareText,
  MessagesSquare,
  Sheet,
  Wallet,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { integrations as available, wait } from "./kuraz-settings";

const logos: Record<string, ReactNode> = {
  birrly: <Wallet />,
  "abay-bank": <Landmark />,
  ledgerline: <BookOpenCheck />,
  hisab: <Calculator />,
  "meseret-sms": <MessageSquareText />,
  postline: <Mail />,
  tabula: <Sheet />,
  chatwire: <MessagesSquare />,
};

export default function IntegrationSettingsExample() {
  const [integrations, setIntegrations] = useState<Integration[]>(() =>
    available.map((integration) => ({ ...integration, logo: logos[integration.id] })),
  );

  const update = (id: string, changes: Partial<Integration>) =>
    setIntegrations((all) =>
      all.map((integration) =>
        integration.id === id ? { ...integration, ...changes } : integration,
      ),
    );

  return (
    <IntegrationList
      className="w-full"
      integrations={integrations}
      onConnect={async (integration) => {
        // A real app starts the provider's sign-in or opens a setup dialog here.
        await wait(800);
        update(integration.id, { connected: true, detail: "Connected just now" });
      }}
      onDisconnect={async (integration) => {
        await wait(600);
        update(integration.id, { connected: false });
      }}
      onConfigure={(integration) => toast.info(`Opens the ${integration.name} settings`)}
    />
  );
}
