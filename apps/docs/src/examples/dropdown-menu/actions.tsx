import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  IconButton,
} from "@tibeb-ui/ui";
import { Copy, Download, Mail, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";

export default function DropdownMenuActions() {
  const [last, setLast] = useState("None yet");

  return (
    <div className="flex items-center gap-4">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <IconButton label="Actions for invoice INV-1042" variant="outline">
            <MoreHorizontal />
          </IconButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuLabel>INV-1042</DropdownMenuLabel>
          <DropdownMenuItem onSelect={() => setLast("Edit")}>
            <Pencil aria-hidden="true" /> Edit
            <DropdownMenuShortcut aria-hidden="true">E</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setLast("Duplicate")}>
            <Copy aria-hidden="true" /> Duplicate
          </DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <Download aria-hidden="true" /> Download
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuItem onSelect={() => setLast("Download PDF")}>PDF</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setLast("Download CSV")}>CSV</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuItem disabled>
            <Mail aria-hidden="true" /> Send reminder
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onSelect={() => setLast("Delete")}>
            <Trash2 aria-hidden="true" /> Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <p className="text-sm text-muted-foreground" role="status">
        Last action: {last}
      </p>
    </div>
  );
}
