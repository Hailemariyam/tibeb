import { toast } from "@tibeb-ui/feedback";
import { ConfirmDialog } from "@tibeb-ui/overlays";
import { InvoiceHistory, PaymentMethodCard, PlanCard, UsageList } from "@tibeb-ui/pages";
import { Button, Link, LinkProvider } from "@tibeb-ui/ui";
import { useState } from "react";
import { PreviewLink } from "../website/kuraz-content";
import { invoices, plan as currentPlan, usage, wait } from "./kuraz-settings";

export default function BillingSettingsExample() {
  const [plan, setPlan] = useState(currentPlan);
  const [confirmCancel, setConfirmCancel] = useState(false);

  return (
    <LinkProvider linkComponent={PreviewLink}>
      <div className="grid w-full gap-6">
        <PlanCard
          plan={plan}
          actions={
            <>
              {/* One button that changes its label, so focus stays on it after the dialog. */}
              <Button
                variant="ghost"
                onClick={() => {
                  if (plan.status !== "canceled") return setConfirmCancel(true);
                  setPlan(currentPlan);
                  toast.success("Your plan renews again");
                }}
              >
                {plan.status === "canceled" ? "Keep my plan" : "Cancel plan"}
              </Button>
              <Button onClick={() => toast.info("Opens the plan picker")}>Change plan</Button>
            </>
          }
        />
        <ConfirmDialog
          open={confirmCancel}
          onOpenChange={setConfirmCancel}
          tone="destructive"
          title="Cancel the Growth plan?"
          description="You keep everything until 5 Jan 2027. Then the workspace becomes read-only."
          confirmLabel="Cancel plan"
          cancelLabel="Keep plan"
          onConfirm={async () => {
            await wait(700);
            setPlan({ ...plan, status: "canceled" });
          }}
        />
        <UsageList
          items={usage}
          labels={{ description: "Resets when the plan renews. Team members don't reset." }}
          footer={
            <p className="text-sm text-muted-foreground">
              Need more? <Link href="/billing/plans">Compare plans</Link>
            </p>
          }
        />
        <PaymentMethodCard
          method={{
            kind: "mobile",
            label: "Birrly wallet · 09•• ••• 412",
            detail: "Charged on the 5th of each month",
          }}
          onUpdate={() => toast.info("Opens the payment form")}
        />
        <InvoiceHistory invoices={invoices} />
      </div>
    </LinkProvider>
  );
}
