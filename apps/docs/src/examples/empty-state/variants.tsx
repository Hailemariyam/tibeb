import { EmptyState } from "@tibeb-ui/feedback";
import { Card, CardAction, CardContent, CardHeader, CardTitle, IconButton } from "@tibeb-ui/ui";
import { BellOff, Settings } from "lucide-react";

export default function EmptyStateVariants() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
        <CardAction>
          <IconButton label="Notification settings" size="sm">
            <Settings />
          </IconButton>
        </CardAction>
      </CardHeader>
      <CardContent>
        {/* size="sm" and a lower heading level fit a panel inside a page. */}
        <EmptyState
          size="sm"
          level={4}
          icon={<BellOff />}
          title="You're all caught up"
          description="New orders, payouts and messages appear here."
        />
      </CardContent>
    </Card>
  );
}
