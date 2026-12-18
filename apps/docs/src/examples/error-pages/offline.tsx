import { OfflinePage } from "@tibeb-ui/pages";
import { Label, Switch } from "@tibeb-ui/ui";
import { useState } from "react";

export default function OfflineExample() {
  // Leave `online` out to follow the browser. Here a switch stands in for the connection.
  const [online, setOnline] = useState(false);
  return (
    <div className="grid w-full justify-items-center gap-6">
      <div className="flex items-center gap-2">
        <Switch id="offline-connection" checked={online} onCheckedChange={setOnline} />
        <Label htmlFor="offline-connection">Connected</Label>
      </div>
      <OfflinePage online={online} onRetry={() => setOnline(navigator.onLine)} />
    </div>
  );
}
