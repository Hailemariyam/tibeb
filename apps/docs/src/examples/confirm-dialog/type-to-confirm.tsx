import { toast } from "@tibeb-ui/feedback";
import { ConfirmDialog } from "@tibeb-ui/overlays";
import { Button } from "@tibeb-ui/ui";

function wait(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

export default function ConfirmDialogTypeToConfirm() {
  return (
    <div className="grid justify-items-center">
      <ConfirmDialog
        trigger={<Button variant="destructive">Delete workspace</Button>}
        title="Delete Abol Coffee Roasters?"
        description="Every invoice, customer and payment record is removed for good."
        confirmLabel="Delete workspace"
        tone="destructive"
        confirmText="Abol Coffee Roasters"
        onConfirm={async () => {
          await wait(900);
          toast.success("In a real app, the workspace would now be deleted");
        }}
      />
    </div>
  );
}
