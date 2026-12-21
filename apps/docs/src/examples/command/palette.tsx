import { toast } from "@tibeb-ui/feedback";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@tibeb-ui/overlays";
import { Button, Kbd, KbdShortcut } from "@tibeb-ui/ui";
import { CornerDownLeft, FilePlus2, FileText, Search, Truck, UserPlus, Users } from "lucide-react";
import { useState } from "react";

// The docs header already uses mod+k for search, so this example opens with mod+j.
const SHORTCUT = "mod+j";

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const run = (message: string) => () => {
    setOpen(false);
    toast(message);
  };

  return (
    <div className="grid justify-items-center gap-3">
      <Button variant="outline" startIcon={<Search />} onClick={() => setOpen(true)}>
        Open command palette
      </Button>
      <p className="text-sm text-muted-foreground">
        Or press <KbdShortcut shortcut={SHORTCUT} />
      </p>
      <CommandDialog open={open} onOpenChange={setOpen} shortcut={SHORTCUT}>
        <CommandInput placeholder="Type a command or search…" />
        <CommandList>
          <CommandEmpty>No commands match. Try “invoice” or “driver”.</CommandEmpty>
          <CommandGroup heading="Create">
            <CommandItem onSelect={run("New invoice started")}>
              <FilePlus2 aria-hidden="true" /> New invoice
              <CommandShortcut aria-hidden="true">N</CommandShortcut>
            </CommandItem>
            <CommandItem keywords={["courier", "ሹፌር"]} onSelect={run("Invite sent to driver")}>
              <UserPlus aria-hidden="true" /> Invite a driver
              <CommandShortcut aria-hidden="true">D</CommandShortcut>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Go to">
            <CommandItem onSelect={run("Opening invoices")}>
              <FileText aria-hidden="true" /> Invoices
            </CommandItem>
            <CommandItem keywords={["clients", "ደንበኞች"]} onSelect={run("Opening customers")}>
              <Users aria-hidden="true" /> Customers
            </CommandItem>
            <CommandItem keywords={["deliveries"]} onSelect={run("Opening shipments")}>
              <Truck aria-hidden="true" /> Shipments
            </CommandItem>
          </CommandGroup>
        </CommandList>
        {/* A visual hint only: the keys work the same without it. */}
        <div
          aria-hidden="true"
          className="flex items-center gap-4 border-t px-3 py-2 text-xs text-muted-foreground"
        >
          <span className="flex items-center gap-1">
            <Kbd>↑</Kbd> <Kbd>↓</Kbd> to move
          </span>
          <span className="flex items-center gap-1">
            <Kbd>
              <CornerDownLeft />
            </Kbd>{" "}
            to run
          </span>
          <span className="ms-auto flex items-center gap-1">
            <Kbd>Esc</Kbd> to close
          </span>
        </div>
      </CommandDialog>
    </div>
  );
}
