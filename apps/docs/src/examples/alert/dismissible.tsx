import { Alert, AlertActions, AlertDescription, AlertTitle } from "@tibeb-ui/feedback";
import { Button } from "@tibeb-ui/ui";
import { useState } from "react";

export default function AlertDismissible() {
  const [visible, setVisible] = useState(true);

  if (!visible) {
    return (
      <Button variant="outline" onClick={() => setVisible(true)}>
        Show the alert again
      </Button>
    );
  }

  return (
    <Alert tone="info" className="max-w-xl" onDismiss={() => setVisible(false)}>
      <AlertTitle>Connect your inventory</AlertTitle>
      <AlertDescription>
        Sync stock levels from your point-of-sale system so the storefront never oversells.
      </AlertDescription>
      <AlertActions>
        <Button size="sm">Connect</Button>
        <Button size="sm" variant="ghost">
          Learn more
        </Button>
      </AlertActions>
    </Alert>
  );
}
