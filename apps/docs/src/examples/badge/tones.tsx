import { Badge } from "@tibeb-ui/ui";

export default function BadgeTones() {
  return (
    <>
      <Badge>Draft</Badge>
      <Badge tone="primary">New</Badge>
      <Badge tone="secondary">Archived</Badge>
      <Badge tone="accent">Beta</Badge>
      <Badge tone="success">Paid</Badge>
      <Badge tone="warning">Pending</Badge>
      <Badge tone="destructive">Overdue</Badge>
      <Badge tone="info">Scheduled</Badge>
    </>
  );
}
