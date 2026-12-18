import { NotificationMatrix, SettingsCard, SettingsRow } from "@tibeb-ui/pages";
import { Switch } from "@tibeb-ui/ui";
import { useState } from "react";
import { channels, notificationDefaults, topics, wait } from "./kuraz-settings";

export default function NotificationSettingsExample() {
  const [preferences, setPreferences] = useState(notificationDefaults);
  const [quietHours, setQuietHours] = useState(true);
  const [mentions, setMentions] = useState(true);

  return (
    <div className="grid w-full gap-6">
      <SettingsCard title="Where we tell you" description="Each change saves at once.">
        <NotificationMatrix
          channels={channels}
          topics={topics}
          value={preferences}
          onChange={async (next, change) => {
            await wait(400);
            // A pretend failure, so you can see a change roll back.
            if (change.topic.id === "new-customer" && change.channel.id === "sms") {
              throw new Error("SMS isn't available for this notification yet.");
            }
            setPreferences(next);
          }}
        />
      </SettingsCard>
      <SettingsCard title="Timing">
        <div className="grid gap-4">
          <SettingsRow
            label="Quiet hours"
            description="Hold SMS and app notifications from 22:00 to 07:00. Email still arrives."
          >
            <Switch checked={quietHours} onCheckedChange={setQuietHours} />
          </SettingsRow>
          <SettingsRow
            label="Mentions"
            description="Notify me when a teammate mentions me on an invoice or customer."
          >
            <Switch checked={mentions} onCheckedChange={setMentions} />
          </SettingsRow>
        </div>
      </SettingsCard>
    </div>
  );
}
