import { Timeline, TimelineItem } from "@tibeb-ui/data-display";
import { Truck } from "lucide-react";

export default function TimelineDelivery() {
  return (
    <Timeline aria-label="Shipment SH-7731 to Bahir Dar" className="w-full max-w-lg">
      <TimelineItem
        status="complete"
        title="Picked up in Addis Ababa"
        description="Kality warehouse, 42 bags"
        time="2026-12-11T07:40:00Z"
        timeFormat={{ dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Addis_Ababa" }}
        locale="en-US"
      />
      <TimelineItem
        status="complete"
        title="Passed Debre Markos checkpoint"
        time="2026-12-11T15:05:00Z"
        timeFormat={{ dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Addis_Ababa" }}
        locale="en-US"
      />
      <TimelineItem
        status="current"
        icon={<Truck />}
        title="On the way to Bahir Dar"
        description="Expected by 4:00 PM today"
      />
      <TimelineItem status="upcoming" title="Delivered to Abay Textiles" />
    </Timeline>
  );
}
