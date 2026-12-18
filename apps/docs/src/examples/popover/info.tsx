import { Popover, PopoverContent, PopoverTrigger } from "@tibeb-ui/overlays";
import { Field, FieldDescription, FieldLabel, IconButton, Input } from "@tibeb-ui/ui";
import { Info } from "lucide-react";

export default function PopoverInfo() {
  return (
    <Field className="w-full max-w-xs">
      <div className="flex items-center gap-1">
        <FieldLabel>TIN</FieldLabel>
        <Popover>
          <PopoverTrigger asChild>
            <IconButton label="What is a TIN?" size="sm">
              <Info />
            </IconButton>
          </PopoverTrigger>
          <PopoverContent arrow side="top" aria-label="About TIN" className="text-sm">
            Your Taxpayer Identification Number is the 10-digit number on your business registration
            certificate, issued by the Ministry of Revenues.
          </PopoverContent>
        </Popover>
      </div>
      <Input inputMode="numeric" placeholder="0012345678" />
      <FieldDescription>Used on every invoice you send.</FieldDescription>
    </Field>
  );
}
