import {
  Button,
  ButtonGroup,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  IconButton,
} from "@tibeb-ui/ui";
import {
  Archive,
  ArrowLeft,
  BellOff,
  Clock,
  MailOpen,
  MoreHorizontal,
  OctagonAlert,
  Tag,
  Trash2,
} from "lucide-react";
import { useState } from "react";

export default function ButtonGroupToolbar() {
  const [status, setStatus] = useState("3 unread in Orders");

  return (
    <div className="grid w-full max-w-lg gap-3">
      <ButtonGroup aria-label="Message toolbar" className="flex-wrap">
        <ButtonGroup>
          <IconButton label="Back to inbox" variant="outline">
            <ArrowLeft className="rtl:rotate-180" />
          </IconButton>
        </ButtonGroup>
        <ButtonGroup aria-label="Message actions">
          <Button variant="outline" startIcon={<Archive />} onClick={() => setStatus("Archived")}>
            Archive
          </Button>
          <Button
            variant="outline"
            startIcon={<OctagonAlert />}
            onClick={() => setStatus("Reported")}
          >
            Report
          </Button>
        </ButtonGroup>
        <ButtonGroup aria-label="Follow-up">
          <Button variant="outline" startIcon={<Clock />} onClick={() => setStatus("Snoozed")}>
            Snooze
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <IconButton label="More actions" variant="outline">
                <MoreHorizontal />
              </IconButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={() => setStatus("Marked as unread")}>
                <MailOpen aria-hidden="true" /> Mark as unread
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setStatus("Label added")}>
                <Tag aria-hidden="true" /> Add label
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setStatus("Thread muted")}>
                <BellOff aria-hidden="true" /> Mute thread
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onSelect={() => setStatus("Deleted")}>
                <Trash2 aria-hidden="true" /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </ButtonGroup>
      </ButtonGroup>
      <p role="status" className="text-sm text-muted-foreground">
        {status}
      </p>
    </div>
  );
}
