import { Timeline, TimelineItem } from "@tibeb-ui/data-display";
import { Avatar, AvatarFallback } from "@tibeb-ui/ui";
import { CheckCircle2, FileText, Send } from "lucide-react";
import { useState } from "react";

const HOUR = 60 * 60 * 1000;

export default function TimelineActivity() {
  // Times relative to when the page opened, so the example always reads naturally.
  const [now] = useState(Date.now);

  return (
    <Timeline aria-label="Invoice INV-1042 history" className="w-full max-w-lg">
      <TimelineItem
        tone="success"
        icon={<CheckCircle2 />}
        title="Payment received"
        description="ETB 48,250.00 by telebirr. Reference TB8831-55K."
        time={now - 2 * HOUR}
        timeFormat="relative"
        locale="en-US"
      />
      <TimelineItem
        avatar={
          <Avatar size="sm">
            <AvatarFallback>HG</AvatarFallback>
          </Avatar>
        }
        title="Hana Girma sent a reminder"
        time={now - 26 * HOUR}
        timeFormat="relative"
        locale="en-US"
      >
        <blockquote className="rounded-md border bg-muted/50 px-3 py-2 text-sm text-muted-foreground">
          Selam, a friendly reminder that INV-1042 is due on Friday. Thank you!
        </blockquote>
      </TimelineItem>
      <TimelineItem
        icon={<Send />}
        tone="info"
        title="Invoice sent to Selam Coffee Export"
        description="finance@selamcoffee.example"
        time={now - 5 * 24 * HOUR}
        timeFormat="relative"
        locale="en-US"
      />
      <TimelineItem
        icon={<FileText />}
        title="Invoice created"
        time={now - 5 * 24 * HOUR - 3 * HOUR}
        timeFormat="relative"
        locale="en-US"
      />
    </Timeline>
  );
}
