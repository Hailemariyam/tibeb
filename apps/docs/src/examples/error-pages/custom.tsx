import { useCountdown } from "@tibeb-ui/hooks";
import { ErrorPage } from "@tibeb-ui/pages";
import { Button } from "@tibeb-ui/ui";
import { RefreshCw } from "lucide-react";

export default function CustomErrorExample() {
  // The server's Retry-After header said 45 seconds.
  const { remaining, active, start } = useCountdown(45);
  return (
    <ErrorPage
      code={429}
      eyebrow="Error 429"
      title="You're going a little fast"
      description="We limit how often reports can be exported, so everyone gets theirs quickly."
      actions={
        <Button size="lg" startIcon={<RefreshCw />} disabled={active} onClick={() => start(45)}>
          {active ? `Try again in ${remaining}s` : "Export again"}
        </Button>
      }
    />
  );
}
