import {
  Button,
  ButtonGroup,
  ButtonGroupSeparator,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  IconButton,
} from "@tibeb-ui/ui";
import { CalendarClock, ChevronDown, FileDown, FileText, Send } from "lucide-react";

export default function ButtonGroupSplitButton() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <ButtonGroup aria-label="Send invoice INV-1042">
        <Button startIcon={<Send className="rtl:-scale-x-100" />}>Send invoice</Button>
        <ButtonGroupSeparator />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <IconButton label="More ways to send" variant="primary">
              <ChevronDown />
            </IconButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>
              <CalendarClock aria-hidden="true" /> Schedule for Monday
            </DropdownMenuItem>
            <DropdownMenuItem>
              <FileText aria-hidden="true" /> Save as draft
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </ButtonGroup>

      <ButtonGroup aria-label="Export report">
        <Button variant="secondary" startIcon={<FileDown />}>
          Export
        </Button>
        <ButtonGroupSeparator />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <IconButton label="Export format" variant="secondary">
              <ChevronDown />
            </IconButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>CSV</DropdownMenuItem>
            <DropdownMenuItem>Excel workbook</DropdownMenuItem>
            <DropdownMenuItem>PDF summary</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </ButtonGroup>
    </div>
  );
}
