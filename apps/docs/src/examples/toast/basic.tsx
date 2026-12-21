import { toast } from "@tibeb-ui/feedback";
import { Button } from "@tibeb-ui/ui";

export default function ToastExample() {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Button
        variant="outline"
        onClick={() =>
          toast.success("Invoice INV-1042 sent", {
            description: "Abyssinia Coffee Co. will receive it by email.",
          })
        }
      >
        Success
      </Button>
      <Button variant="outline" onClick={() => toast.info("Exports are ready to download")}>
        Info
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast.warning("Stock is running low", {
            description: "Only 4 bags of Yirgacheffe are left in Bole.",
          })
        }
      >
        Warning
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast.error("Payment failed", {
            description: "The bank declined the transfer. No money was taken.",
          })
        }
      >
        Error
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast({
            title: "Order #5821 archived",
            action: {
              label: "Undo",
              altText: "Restore it from the Archived orders page",
              onClick: () => toast.success("Order #5821 restored"),
            },
          })
        }
      >
        With action
      </Button>
    </div>
  );
}
