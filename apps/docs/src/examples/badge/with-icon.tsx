import { Badge } from "@tibeb-ui/ui";
import { CircleCheck, Clock, CircleX } from "lucide-react";

export default function BadgeWithIcon() {
  return (
    <>
      <Badge tone="success" size="lg">
        <CircleCheck aria-hidden="true" /> Payment received
      </Badge>
      <Badge tone="warning" size="lg">
        <Clock aria-hidden="true" /> Awaiting approval
      </Badge>
      <Badge tone="destructive" size="lg">
        <CircleX aria-hidden="true" /> Card declined
      </Badge>
    </>
  );
}
