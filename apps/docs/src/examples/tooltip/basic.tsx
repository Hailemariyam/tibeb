import { Badge, Button, Tooltip, TooltipContent, TooltipTrigger } from "@tibeb-ui/ui";
import { Info } from "lucide-react";

export default function TooltipExample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="outline">Export</Button>
        </TooltipTrigger>
        <TooltipContent>Download the current view as CSV</TooltipContent>
      </Tooltip>

      <div className="flex items-center gap-1.5 text-sm">
        Net revenue
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label="About net revenue"
              className="grid size-6 place-items-center rounded-full text-muted-foreground outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
            >
              <Info aria-hidden="true" className="size-4" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="top">
            Sales minus refunds, discounts and payment fees.
          </TooltipContent>
        </Tooltip>
      </div>

      <Tooltip>
        <TooltipTrigger asChild>
          <Badge tone="warning" tabIndex={0}>
            Pending
          </Badge>
        </TooltipTrigger>
        <TooltipContent side="bottom" arrow={false}>
          Waiting for the bank to confirm the transfer
        </TooltipContent>
      </Tooltip>
    </div>
  );
}
