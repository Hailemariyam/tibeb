import { Alert, AlertDescription, AlertTitle } from "@tibeb-ui/feedback";
import { Link } from "@tibeb-ui/ui";
import { Truck } from "lucide-react";

export default function AlertCompact() {
  return (
    <div className="grid w-full max-w-xl gap-3">
      <Alert tone="success">
        <AlertTitle>Your changes were saved.</AlertTitle>
      </Alert>
      <Alert tone="info" icon={<Truck />}>
        <AlertTitle>Deliveries to Hawassa take an extra day this week</AlertTitle>
        <AlertDescription>
          <p>
            The Shashemene road is under repair until 14 January.{" "}
            <Link href="#/components/alert">See the route map</Link>
          </p>
        </AlertDescription>
      </Alert>
      <Alert icon={null}>
        <AlertDescription>
          Prices include 15% VAT. Businesses with a TIN can download VAT invoices from the Orders
          page.
        </AlertDescription>
      </Alert>
    </div>
  );
}
