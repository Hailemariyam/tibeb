import { toast } from "@tibeb-ui/feedback";
import { ConfirmDialog } from "@tibeb-ui/overlays";
import { Button, Field, FieldLabel, Switch } from "@tibeb-ui/ui";
import { Trash2 } from "lucide-react";
import { useState } from "react";

function wait(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

export default function ConfirmDialogAsync() {
  const [failNext, setFailNext] = useState(true);
  const [deleted, setDeleted] = useState(false);

  async function deleteInvoice() {
    await wait(1200);
    if (failNext) {
      setFailNext(false);
      throw new Error("INV-1042 has a payment in progress. Try again in a minute.");
    }
    setDeleted(true);
    toast.success("Invoice INV-1042 deleted");
  }

  return (
    <div className="grid justify-items-center gap-4">
      <ConfirmDialog
        trigger={
          <Button variant="destructive" startIcon={<Trash2 />} disabled={deleted}>
            Delete invoice
          </Button>
        }
        title="Delete invoice INV-1042?"
        description="Abyssinia Coffee Co. will no longer be able to pay it. This cannot be undone."
        confirmLabel="Delete invoice"
        tone="destructive"
        icon={<Trash2 />}
        onConfirm={deleteInvoice}
      />
      <Field orientation="horizontal">
        <Switch checked={failNext} onCheckedChange={setFailNext} disabled={deleted} />
        <FieldLabel>Simulate a failure on the next attempt</FieldLabel>
      </Field>
      {deleted ? (
        <Button variant="link" onClick={() => setDeleted(false)}>
          Reset example
        </Button>
      ) : null}
    </div>
  );
}
