import { Alert, AlertActions, AlertDescription, AlertTitle } from "@tibeb-ui/feedback";
import { Button } from "@tibeb-ui/ui";
import { ArrowRight } from "lucide-react";

export default function AlertPayout() {
  return (
    <Alert tone="warning" className="max-w-xl">
      <AlertTitle>Payouts are paused until you verify your business</AlertTitle>
      <AlertDescription>
        <p>ETB 48,250.00 is waiting to be paid out. To release it, upload:</p>
        <ul>
          <li>Your trade license, renewed for 2018 E.C.</li>
          <li>A bank letter for the account ending in 7781</li>
        </ul>
      </AlertDescription>
      <AlertActions>
        <Button size="sm" endIcon={<ArrowRight className="rtl:rotate-180" />}>
          Verify business
        </Button>
        <Button size="sm" variant="ghost">
          Contact support
        </Button>
      </AlertActions>
    </Alert>
  );
}
