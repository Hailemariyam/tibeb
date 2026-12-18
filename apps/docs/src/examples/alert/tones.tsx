import { Alert, AlertDescription, AlertTitle } from "@tibeb-ui/feedback";

export default function AlertTones() {
  return (
    <div className="grid w-full max-w-xl gap-3">
      <Alert>
        <AlertTitle>Scheduled maintenance</AlertTitle>
        <AlertDescription>
          Payments are unavailable on Sunday from 02:00 to 03:00 EAT.
        </AlertDescription>
      </Alert>
      <Alert tone="info">
        <AlertTitle>New tax rates apply from 1 January</AlertTitle>
        <AlertDescription>
          Invoices created after that date use the updated VAT rules.
        </AlertDescription>
      </Alert>
      <Alert tone="success">
        <AlertTitle>Bank account verified</AlertTitle>
        <AlertDescription>Your next payout will arrive within two business days.</AlertDescription>
      </Alert>
      <Alert tone="warning">
        <AlertTitle>Card expires soon</AlertTitle>
        <AlertDescription>Update the card ending in 4242 before 31 January.</AlertDescription>
      </Alert>
      <Alert tone="destructive">
        <AlertTitle>3 payments failed</AlertTitle>
        <AlertDescription>
          Customers were notified. Retry them from the Payments page.
        </AlertDescription>
      </Alert>
    </div>
  );
}
