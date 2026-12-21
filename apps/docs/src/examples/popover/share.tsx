import { toast } from "@tibeb-ui/feedback";
import { Popover, PopoverContent, PopoverTrigger } from "@tibeb-ui/overlays";
import { Button, Field, FieldDescription, FieldLabel, Input, Switch } from "@tibeb-ui/ui";
import { Copy, Share2 } from "lucide-react";
import { useId } from "react";

export default function PopoverShare() {
  const titleId = useId();
  const link = "https://pay.tibeb.example/i/INV-1042";

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" startIcon={<Share2 />}>
          Share invoice
        </Button>
      </PopoverTrigger>
      <PopoverContent aria-labelledby={titleId} className="grid w-80 gap-4">
        <div className="grid gap-1">
          <h2 id={titleId} className="font-heading text-base font-semibold">
            Share INV-1042
          </h2>
          <p className="text-sm text-muted-foreground">
            Anyone with the link can view and pay this invoice.
          </p>
        </div>
        <Field>
          <FieldLabel>Payment link</FieldLabel>
          <div className="flex gap-2">
            <Input readOnly value={link} className="min-w-0" />
            <Button
              variant="secondary"
              size="icon"
              aria-label="Copy payment link"
              onClick={() => {
                void navigator.clipboard?.writeText(link);
                toast.success("Link copied");
              }}
            >
              <Copy />
            </Button>
          </div>
        </Field>
        <Field orientation="horizontal">
          <Switch defaultChecked />
          <FieldLabel>Send a reminder after 7 days</FieldLabel>
          <FieldDescription>Reminders go to finance@abyssinia.example.</FieldDescription>
        </Field>
      </PopoverContent>
    </Popover>
  );
}
