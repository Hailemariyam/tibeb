import { toast } from "@tibeb-ui/feedback";
import { formatShortcut } from "@tibeb-ui/hooks";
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
import { Button } from "@tibeb-ui/ui";
import { FilePlus2, FileText, Moon, Truck, UserPlus, Users } from "lucide-react";
import { useState } from "react";

// The docs header already uses mod+k for search, so this example opens with mod+j.
const SHORTCUT = "mod+j";

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const run = (message: string) => {
    setOpen(false);
    toast(message);
  };

  return (
    <div className="grid justify-items-center gap-2">
      <Button variant="outline" onClick={() => setOpen(true)}>
        Open command palette
      </Button>
      <p className="text-sm text-muted-foreground">
        Or press{" "}
        <kbd className="rounded border bg-muted px-1.5 text-xs">{formatShortcut(SHORTCUT)}</kbd>
      </p>
      <CommandDialog open={open} onOpenChange={setOpen} shortcut={SHORTCUT}>
        <CommandInput placeholder="Type a command or search…" />
        <CommandList>
          <CommandEmpty>No commands match. Try “invoice” or “driver”.</CommandEmpty>
          <CommandGroup heading="Create">
            <CommandItem onSelect={() => run("New invoice started")}>
              <FilePlus2 aria-hidden="true" />
              New invoice
              <CommandShortcut aria-hidden="true">N</CommandShortcut>
            </CommandItem>
            <CommandItem
              keywords={["courier", "ሹፌር"]}
              onSelect={() => run("Invite sent to driver")}
            >
              <UserPlus aria-hidden="true" />
              Invite a driver
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Go to">
            <CommandItem onSelect={() => run("Opening invoices")}>
              <FileText aria-hidden="true" />
              Invoices
            </CommandItem>
            <CommandItem keywords={["clients", "ደንበኞች"]} onSelect={() => run("Opening customers")}>
              <Users aria-hidden="true" />
              Customers
            </CommandItem>
            <CommandItem keywords={["deliveries"]} onSelect={() => run("Opening shipments")}>
              <Truck aria-hidden="true" />
              Shipments
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Preferences">
            <CommandItem
              keywords={["theme", "dark"]}
              onSelect={() => run("Use the mode toggle in the header")}
            >
              <Moon aria-hidden="true" />
              Toggle dark mode
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </div>
  );
}
