import { IconButton, Tooltip, TooltipContent, TooltipTrigger } from "@tibeb-ui/ui";
import { Copy, Download, Printer, Trash2 } from "lucide-react";

const actions = [
  { label: "Copy invoice link", Icon: Copy },
  { label: "Download PDF", Icon: Download },
  { label: "Print invoice", Icon: Printer },
];

export default function IconButtonToolbar() {
  return (
    <div
      role="group"
      aria-label="Invoice actions"
      className="flex items-center gap-1 rounded-lg border p-1"
    >
      {actions.map(({ label, Icon }) => (
        <Tooltip key={label}>
          <TooltipTrigger asChild>
            <IconButton label={label}>
              <Icon />
            </IconButton>
          </TooltipTrigger>
          <TooltipContent>{label}</TooltipContent>
        </Tooltip>
      ))}
      <Tooltip>
        <TooltipTrigger asChild>
          <IconButton label="Delete invoice" variant="ghost" className="text-destructive">
            <Trash2 />
          </IconButton>
        </TooltipTrigger>
        <TooltipContent>Delete invoice</TooltipContent>
      </Tooltip>
    </div>
  );
}
