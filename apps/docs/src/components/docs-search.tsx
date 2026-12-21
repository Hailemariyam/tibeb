import { formatShortcut, isApplePlatform } from "@tibeb-ui/hooks";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@tibeb-ui/overlays";
import { Button } from "@tibeb-ui/ui";
import { Search } from "lucide-react";
import { useRef, useState } from "react";
import { navigation } from "../nav.js";
import { href } from "../router.js";

const SHORTCUT = "mod+k";

/** Header search: a command palette over every docs page, opened with ⌘K / Ctrl+K. */
export function DocsSearch({ currentPath }: { currentPath: string }) {
  const [open, setOpen] = useState(false);
  const destination = useRef<string | null>(null);
  const shortcut = formatShortcut(SHORTCUT);

  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        aria-keyshortcuts={isApplePlatform() ? "Meta+K" : "Control+K"}
        className="w-9 justify-start bg-muted px-0 font-normal text-muted-foreground shadow-none hover:bg-muted hover:text-foreground max-sm:justify-center sm:w-44 sm:px-3 xl:w-64"
        onClick={() => setOpen(true)}
      >
        <Search aria-hidden="true" />
        <span className="max-sm:sr-only">
          Search<span className="hidden xl:inline"> documentation</span>…
        </span>
        <kbd
          aria-hidden="true"
          className="ms-auto hidden h-5 items-center rounded border bg-background px-1.5 font-sans text-[0.6875rem] font-medium sm:inline-flex"
        >
          {shortcut}
        </kbd>
      </Button>
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        shortcut={SHORTCUT}
        title="Search documentation"
        description="Type to find a component or guide, then press Enter."
        label="Search documentation"
        onCloseAutoFocus={(event) => {
          // Navigate once the palette has released focus, so the new page heading can take it.
          const path = destination.current;
          destination.current = null;
          if (!path || path === currentPath) return;
          event.preventDefault();
          window.location.hash = href(path);
        }}
      >
        <CommandInput placeholder="Search components and guides…" />
        <CommandList>
          <CommandEmpty>No pages match. Try a component name such as “dialog”.</CommandEmpty>
          {navigation.map((group) => (
            <CommandGroup key={group.title} heading={group.title}>
              {group.items.map((item) => (
                <CommandItem
                  key={item.path}
                  value={item.title}
                  keywords={[group.title]}
                  onSelect={() => {
                    destination.current = item.path;
                    setOpen(false);
                  }}
                >
                  {item.title}
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
        </CommandList>
      </CommandDialog>
    </>
  );
}
