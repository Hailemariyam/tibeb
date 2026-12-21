import { Badge, Button, Spinner } from "@tibeb-ui/ui";
import { Send } from "lucide-react";

export default function SpinnerButtons() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {/* Button draws its own spinner, sets aria-busy and blocks clicks while loading. */}
      <Button loading loadingText="Sending…" startIcon={<Send />}>
        Send invoice
      </Button>
      <Button variant="outline" loading>
        Save draft
      </Button>
      <Badge tone="info" className="gap-1.5">
        <Spinner decorative size="xs" />
        Syncing
      </Badge>
    </div>
  );
}
