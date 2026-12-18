import { toast } from "@tibeb-ui/feedback";
import { ConfirmDialog } from "@tibeb-ui/overlays";
import {
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  Field,
  FieldLabel,
  Switch,
} from "@tibeb-ui/ui";
import { CheckCircle2, Trash2, TriangleAlert } from "lucide-react";

export default function SoundInContext() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Order #5821 · Tomoca Coffee</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4">
        <Field orientation="horizontal">
          <Switch defaultChecked />
          <FieldLabel>Notify the customer by SMS</FieldLabel>
        </Field>
        <p className="text-sm text-muted-foreground">
          3 × Yirgacheffe 500 g · ETB 2,850 · Bole, Addis Ababa
        </p>
      </CardContent>
      <CardFooter className="flex flex-wrap gap-2">
        <Button
          startIcon={<CheckCircle2 />}
          onClick={() => toast.success("Order #5821 marked as paid")}
        >
          Mark as paid
        </Button>
        <Button
          variant="outline"
          startIcon={<TriangleAlert />}
          onClick={() =>
            toast.warning("Delivery delayed", { description: "The courier is 20 minutes late." })
          }
        >
          Report delay
        </Button>
        <ConfirmDialog
          trigger={
            <Button variant="ghost" startIcon={<Trash2 />}>
              Cancel order
            </Button>
          }
          title="Cancel order #5821?"
          description="Tomoca Coffee is refunded ETB 2,850 and notified."
          confirmLabel="Cancel order"
          cancelLabel="Keep order"
          tone="destructive"
          onConfirm={() => toast("Order #5821 cancelled")}
        />
      </CardFooter>
    </Card>
  );
}
