import { toast } from "@tibeb-ui/feedback";
import { TimePicker } from "@tibeb-ui/forms";
import {
  Button,
  Checkbox,
  Field,
  FieldLabel,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
} from "@tibeb-ui/ui";
import { BellRing, Mail, MessageSquareText, MoonStar } from "lucide-react";
import { useId, useState } from "react";
import { LOCALE } from "../../lib/format.js";
import { SaveStatus, SettingsCard, wait } from "./shared.js";

const channels = [
  { id: "email", label: "Email", icon: Mail },
  { id: "push", label: "Push", icon: BellRing },
  { id: "sms", label: "SMS", icon: MessageSquareText },
] as const;
type Channel = (typeof channels)[number]["id"];

const events = [
  { id: "order", label: "New order", description: "Every order, as it is placed." },
  { id: "vip", label: "VIP order", description: "Orders from customers in the VIP segment." },
  { id: "payment", label: "Payment problem", description: "Failed or timed-out payments." },
  { id: "stock", label: "Low stock", description: "When a product reaches its reorder point." },
  { id: "refund", label: "Refund request", description: "A customer asks for their money back." },
  { id: "team", label: "Team changes", description: "Invitations, role changes and sign-ins." },
] as const;
type EventId = (typeof events)[number]["id"];

type Matrix = Record<EventId, Record<Channel, boolean>>;

const initialMatrix: Matrix = {
  order: { email: false, push: true, sms: false },
  vip: { email: true, push: true, sms: true },
  payment: { email: true, push: true, sms: false },
  stock: { email: true, push: false, sms: false },
  refund: { email: true, push: true, sms: false },
  team: { email: true, push: false, sms: false },
};

/** What reaches you, and where: a grid of events and channels, quiet hours and a digest. */
export function NotificationSettings() {
  const quietId = useId();
  const digestId = useId();
  const [matrix, setMatrix] = useState(initialMatrix);
  const [quiet, setQuiet] = useState(true);
  const [quietFrom, setQuietFrom] = useState<string | null>("21:00");
  const [quietTo, setQuietTo] = useState<string | null>("07:00");
  const [digest, setDigest] = useState("monday");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);

  const toggle = (event: EventId, channel: Channel, on: boolean) => {
    setSaved(null);
    setMatrix((current) => ({ ...current, [event]: { ...current[event], [channel]: on } }));
  };
  const enabledCount = Object.values(matrix).reduce(
    (sum, row) => sum + Object.values(row).filter(Boolean).length,
    0,
  );

  return (
    <>
      <SettingsCard
        title="Alerts"
        description={`${String(enabledCount)} alerts on. SMS is kept for what can't wait.`}
      >
        <div
          role="region"
          aria-labelledby={`${quietId}-caption`}
          // Scrollable regions must be focusable for keyboard users.
          // eslint-disable-next-line jsx-a11y-x/no-noninteractive-tabindex
          tabIndex={0}
          className="-mx-2 overflow-x-auto px-2 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
        >
          <table className="w-full min-w-[32rem] text-sm">
            <caption id={`${quietId}-caption`} className="sr-only">
              Alerts by event and channel
            </caption>
            <thead>
              <tr className="border-b text-muted-foreground">
                <th scope="col" className="py-2 pe-4 text-start font-medium">
                  Event
                </th>
                {channels.map((channel) => {
                  const Icon = channel.icon;
                  return (
                    <th key={channel.id} scope="col" className="w-20 px-2 py-2 font-medium">
                      <span className="inline-flex items-center gap-1.5">
                        <Icon aria-hidden="true" className="size-3.5" />
                        {channel.label}
                      </span>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {events.map((event) => (
                <tr key={event.id} className="border-b last:border-b-0">
                  <th scope="row" className="py-3 pe-4 text-start font-normal">
                    <span className="block font-medium">{event.label}</span>
                    <span className="block text-xs text-muted-foreground">{event.description}</span>
                  </th>
                  {channels.map((channel) => (
                    <td key={channel.id} className="px-2 py-3 text-center">
                      <Checkbox
                        aria-label={`${event.label}, ${channel.label.toLowerCase()}`}
                        checked={matrix[event.id][channel.id]}
                        onCheckedChange={(checked) =>
                          toggle(event.id, channel.id, checked === true)
                        }
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SettingsCard>

      <SettingsCard
        title="Quiet hours"
        description="Push and SMS alerts wait until morning. VIP orders still come through."
        action={
          <>
            <Label htmlFor={quietId} className="sr-only">
              Quiet hours
            </Label>
            <Switch
              id={quietId}
              checked={quiet}
              onCheckedChange={(on) => {
                setSaved(null);
                setQuiet(on);
              }}
            />
          </>
        }
      >
        <div className="flex flex-wrap items-end gap-4">
          <span
            aria-hidden="true"
            className="grid size-11 place-items-center rounded-xl bg-accent-soft text-accent-emphasis"
          >
            <MoonStar className="size-5" />
          </span>
          <Field disabled={!quiet} className="w-40">
            <FieldLabel>From</FieldLabel>
            <TimePicker value={quietFrom} onValueChange={setQuietFrom} step={30} locale={LOCALE} />
          </Field>
          <Field disabled={!quiet} className="w-40">
            <FieldLabel>Until</FieldLabel>
            <TimePicker value={quietTo} onValueChange={setQuietTo} step={30} locale={LOCALE} />
          </Field>
        </div>
      </SettingsCard>

      <SettingsCard
        title="Weekly digest"
        description="Sales, best sellers and stock to reorder, in one email."
        footer={
          <>
            <SaveStatus message={saved} className="me-auto" />
            <Button
              loading={saving}
              onClick={async () => {
                setSaving(true);
                await wait();
                setSaving(false);
                setSaved("Notification preferences saved.");
                toast.success("Notification preferences saved");
              }}
            >
              Save preferences
            </Button>
          </>
        }
      >
        <div className="grid max-w-xs gap-2">
          <Label htmlFor={digestId}>Send the digest</Label>
          <Select
            value={digest}
            onValueChange={(value) => {
              setSaved(null);
              setDigest(value);
            }}
          >
            <SelectTrigger id={digestId}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="monday">Monday at 08:00</SelectItem>
              <SelectItem value="friday">Friday at 17:00</SelectItem>
              <SelectItem value="off">Don't send a digest</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </SettingsCard>
    </>
  );
}
