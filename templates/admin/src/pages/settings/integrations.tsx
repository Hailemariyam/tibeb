import { toast } from "@tibeb-ui/feedback";
import { useConfirm } from "@tibeb-ui/overlays";
import {
  Badge,
  Button,
  Card,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Input,
  Label,
  Switch,
} from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import {
  BookOpenCheck,
  Copy,
  CreditCard,
  Eye,
  EyeOff,
  Landmark,
  Mail,
  RefreshCw,
  Smartphone,
  Truck,
  Webhook,
  type LucideIcon,
} from "lucide-react";
import { useId, useState } from "react";
import { timeAgo } from "../../lib/format.js";
import { useAdminStore } from "../../state/store.js";
import { SaveStatus, SettingsCard, wait } from "./shared.js";

interface Integration {
  id: string;
  name: string;
  category: string;
  description: string;
  icon: LucideIcon;
  tint: string;
  connected: boolean;
  /** Minutes since the last sync, when connected. */
  syncedMinutesAgo?: number;
}

const initialIntegrations: Integration[] = [
  {
    id: "telebirr",
    name: "telebirr payments",
    category: "Payments",
    description: "Take wallet payments online and in the boutiques with a QR code.",
    icon: Smartphone,
    tint: "bg-info-soft text-info-emphasis",
    connected: true,
    syncedMinutesAgo: 3,
  },
  {
    id: "cbe",
    name: "CBE Birr",
    category: "Payments",
    description: "Settle wallet payments straight into the atelier's CBE account.",
    icon: Landmark,
    tint: "bg-primary-soft text-primary-emphasis",
    connected: true,
    syncedMinutesAgo: 11,
  },
  {
    id: "cards",
    name: "Card payments",
    category: "Payments",
    description: "Visa and Mastercard for customers abroad, with 3-D Secure.",
    icon: CreditCard,
    tint: "bg-accent-soft text-accent-emphasis",
    connected: true,
    syncedMinutesAgo: 26,
  },
  {
    id: "courier",
    name: "Courier dispatch API",
    category: "Delivery",
    description: "Book pickups and share tracking links when an order ships.",
    icon: Truck,
    tint: "bg-success-soft text-success-emphasis",
    connected: false,
  },
  {
    id: "mailing",
    name: "Mailing list",
    category: "Marketing",
    description: "Sync customers who opted in, by segment, for collection launches.",
    icon: Mail,
    tint: "bg-warning-soft text-warning-emphasis",
    connected: false,
  },
  {
    id: "accounting",
    name: "Accounting export",
    category: "Finance",
    description: "Send daily sales and VAT totals to your accountant's ledger.",
    icon: BookOpenCheck,
    tint: "bg-muted text-foreground",
    connected: true,
    syncedMinutesAgo: 60 * 9,
  },
];

function isHttps(value: string): boolean {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

const SAMPLE_SECRET = "whsec_sample_7Qm2Xb9LtR4pVz6NcK1eJ8wH";

function Webhooks() {
  const endpointId = useId();
  const secretId = useId();
  const [endpoint, setEndpoint] = useState("https://erp.aksumatelier.example/hooks/orders");
  const [error, setError] = useState<string | null>(null);
  const [reveal, setReveal] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function copySecret() {
    try {
      if (!navigator.clipboard) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(SAMPLE_SECRET);
      toast.success("Signing secret copied");
    } catch {
      toast.error("Couldn't copy the secret", { description: "Reveal it and copy it yourself." });
    }
  }

  async function save() {
    const valid = isHttps(endpoint);
    if (!valid) {
      setError("Enter an https address, such as https://example.com/hooks/orders");
      return;
    }
    setError(null);
    setSaving(true);
    await wait();
    setSaving(false);
    setSaved("Webhook endpoint saved. A test event was sent.");
    toast.success("Webhook endpoint saved");
  }

  return (
    <SettingsCard
      title="Webhooks"
      description="We send order, payment and stock events to your systems as they happen."
      action={
        <span
          aria-hidden="true"
          className="grid size-10 place-items-center rounded-xl bg-secondary text-secondary-foreground"
        >
          <Webhook className="size-5" />
        </span>
      }
      footer={
        <>
          <SaveStatus message={saved} className="me-auto" />
          <Button loading={saving} onClick={() => void save()}>
            Save endpoint
          </Button>
        </>
      }
    >
      <div className="grid gap-5 @3xl/page:grid-cols-2">
        <Field controlId={endpointId} error={error ?? undefined} required>
          <FieldLabel>Endpoint URL</FieldLabel>
          <Input
            type="url"
            value={endpoint}
            onChange={(event) => {
              setSaved(null);
              setEndpoint(event.target.value);
            }}
            inputMode="url"
          />
          <FieldDescription>
            Must use https. We retry failed deliveries for 24 hours.
          </FieldDescription>
          <FieldError />
        </Field>
        <div className="grid content-start gap-2">
          <Label htmlFor={secretId}>Signing secret</Label>
          <div className="flex gap-2">
            <Input
              id={secretId}
              readOnly
              type={reveal ? "text" : "password"}
              value={SAMPLE_SECRET}
              className="font-mono"
              aria-describedby={`${secretId}-hint`}
            />
            <Button
              variant="outline"
              size="md"
              aria-pressed={reveal}
              startIcon={reveal ? <EyeOff /> : <Eye />}
              onClick={() => setReveal(!reveal)}
            >
              {reveal ? "Hide" : "Reveal"}
            </Button>
            <Button variant="outline" startIcon={<Copy />} onClick={() => void copySecret()}>
              Copy
            </Button>
          </div>
          <p id={`${secretId}-hint`} className="text-xs text-muted-foreground">
            A sample secret for this template. Verify the signature header on every event.
          </p>
        </div>
      </div>
    </SettingsCard>
  );
}

/** Payment, delivery and finance connections, each one switch away. */
export function IntegrationSettings() {
  const { now, log } = useAdminStore();
  const confirm = useConfirm();
  const [integrations, setIntegrations] = useState(initialIntegrations);
  const connected = integrations.filter((integration) => integration.connected).length;

  async function toggle(integration: Integration, on: boolean) {
    if (!on) {
      const ok = await confirm({
        title: `Disconnect ${integration.name}?`,
        description:
          integration.category === "Payments"
            ? "Customers won't be able to pay this way until you connect it again."
            : "Syncing stops now. Nothing already synced is deleted.",
        confirmLabel: "Disconnect",
        tone: "destructive",
      });
      if (!ok) return;
    }
    setIntegrations((list) =>
      list.map((entry) =>
        entry.id === integration.id
          ? { ...entry, connected: on, ...(on ? { syncedMinutesAgo: 0 } : {}) }
          : entry,
      ),
    );
    log({
      action: on ? "connected" : "disconnected",
      target: integration.name,
      tone: on ? "success" : "warning",
      href: "/settings/integrations",
    });
    toast[on ? "success" : "warning"](`${integration.name} ${on ? "connected" : "disconnected"}`);
  }

  return (
    <>
      <p className="text-sm text-muted-foreground">
        <span className="font-medium text-foreground">{connected}</span> of {integrations.length}{" "}
        integrations connected.
      </p>
      <ul className="grid gap-4 @2xl/page:grid-cols-2 @5xl/page:grid-cols-3">
        {integrations.map((integration) => {
          const Icon = integration.icon;
          const switchId = `integration-${integration.id}`;
          return (
            <li key={integration.id}>
              <Card
                className={cn(
                  "grid h-full content-between gap-5 p-5 transition-shadow hover:shadow-md",
                  integration.connected && "border-primary/25",
                )}
              >
                <div className="grid gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <span
                      aria-hidden="true"
                      className={cn("grid size-11 place-items-center rounded-xl", integration.tint)}
                    >
                      <Icon className="size-5" />
                    </span>
                    <Switch
                      id={switchId}
                      aria-label={integration.name}
                      checked={integration.connected}
                      onCheckedChange={(on) => void toggle(integration, on)}
                    />
                  </div>
                  <div className="grid gap-1">
                    <h3 className="font-medium">{integration.name}</h3>
                    <p className="text-sm text-muted-foreground">{integration.description}</p>
                  </div>
                </div>
                <div className="grid gap-2 border-t pt-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge appearance="outline">{integration.category}</Badge>
                    {integration.connected ? (
                      <Badge tone="success" appearance="soft">
                        Connected
                      </Badge>
                    ) : (
                      <Badge tone="neutral" appearance="soft">
                        Not connected
                      </Badge>
                    )}
                  </div>
                  {integration.connected ? (
                    <span className="flex items-center gap-1.5 text-muted-foreground">
                      <RefreshCw aria-hidden="true" className="size-3" />
                      Synced{" "}
                      {integration.syncedMinutesAgo
                        ? timeAgo(
                            new Date(now.getTime() - integration.syncedMinutesAgo * 60_000),
                            now,
                          )
                        : "just now"}
                    </span>
                  ) : (
                    <span className="text-muted-foreground">Switch on to connect.</span>
                  )}
                </div>
              </Card>
            </li>
          );
        })}
      </ul>
      <Webhooks />
    </>
  );
}
