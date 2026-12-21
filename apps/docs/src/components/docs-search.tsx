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
import { useMemo, useRef, useState } from "react";
import { navigation } from "../nav.js";
import { href } from "../router.js";

const SHORTCUT = "mod+k";

/**
 * Other names people search for, such as the names other libraries use, so "sheet" finds the
 * Drawer and "sonner" finds Toast. Keyed by page path.
 */
const ALIASES: Record<string, string[]> = {
  "/getting-started/theme-builder": ["themes", "customize", "colors", "presets"],
  "/components/command": ["command palette", "cmdk", "spotlight", "kbar"],
  "/components/confirm-dialog": ["alert dialog", "are you sure"],
  "/components/combobox": ["autocomplete", "typeahead", "searchable select"],
  "/components/data-table": ["table", "grid", "datagrid", "sorting", "filtering"],
  "/components/date-picker": ["date range", "calendar input", "ethiopian date"],
  "/components/drawer": ["sheet", "side panel", "off-canvas", "slide over"],
  "/components/empty-state": ["empty", "zero state", "no results"],
  "/components/file-uploader": ["dropzone", "upload", "file input"],
  "/components/form": ["field", "label", "validation", "react hook form"],
  "/components/heading-text": ["typography", "prose", "text"],
  "/components/input": ["text field", "textarea", "text input"],
  "/components/multi-select": ["tags input", "chips"],
  "/components/navigation-menu": ["mega menu", "nav"],
  "/components/otp-input": ["input otp", "one-time code", "pin", "verification code"],
  "/components/password-input": ["password strength", "show password"],
  "/components/rich-text-editor": ["wysiwyg", "editor", "markdown"],
  "/components/segmented-control": ["segmented", "radio buttons", "switcher"],
  "/components/skeleton": ["placeholder", "shimmer", "loading"],
  "/components/spinner": ["loader", "loading"],
  "/components/stepper": ["steps", "wizard", "progress steps"],
  "/components/toast": ["sonner", "notification", "snackbar"],
  "/components/tooltip": ["hint", "title"],
  "/components/tree-view": ["tree", "file tree"],
  "/charts": ["chart", "graph", "recharts"],
};

/** Every letter of the query in order, as in "dtpkr" for "date picker": a typo-tolerant last resort. */
function isSubsequence(query: string, text: string): boolean {
  let index = 0;
  for (const letter of text) if (letter === query[index]) index += 1;
  return index === query.length;
}

/**
 * Ranks a page for the palette: its own title first, then its other names, then its group.
 * cmdk's default fuzzy score would match "drawer" inside "radio buttons, switcher", so ranking
 * is by whole words, with fuzzy matching on the title only as a last resort.
 */
function rankPage(title: string, search: string, keywords: string[] = []): number {
  const query = search.trim().toLowerCase();
  if (!query) return 1;
  const name = title.toLowerCase();
  const words = (text: string) => text.split(/[\s&,./-]+/);
  const [group = "", ...aliases] = keywords.map((keyword) => keyword.toLowerCase());
  if (name === query) return 1;
  if (name.startsWith(query)) return 0.9;
  if (words(name).some((word) => word.startsWith(query))) return 0.8;
  if (aliases.some((alias) => alias.startsWith(query))) return 0.7;
  if (aliases.some((alias) => words(alias).some((word) => word.startsWith(query)))) return 0.6;
  if (name.includes(query)) return 0.5;
  if (words(group).some((word) => word.startsWith(query))) return 0.3;
  return isSubsequence(query.replace(/\s+/g, ""), name.replace(/\s+/g, "")) ? 0.1 : 0;
}

/** Header search: a command palette over every docs page, opened with ⌘K / Ctrl+K. */
export function DocsSearch({ currentPath }: { currentPath: string }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const destination = useRef<string | null>(null);
  const shortcut = formatShortcut(SHORTCUT);
  // Filtered and sorted here rather than by cmdk: its DOM reordering is undone when React
  // mounts and unmounts items between queries, which left exact matches below fuzzy ones.
  const results = useMemo(() => {
    const groups = navigation
      .map((group) => ({
        title: group.title,
        items: group.items
          .map((item) => ({
            item,
            score: rankPage(item.title, search, [group.title, ...(ALIASES[item.path] ?? [])]),
          }))
          .filter((result) => result.score > 0)
          .sort((a, b) => b.score - a.score),
      }))
      .filter((group) => group.items.length > 0);
    if (search.trim()) groups.sort((a, b) => b.items[0]!.score - a.items[0]!.score);
    return groups;
  }, [search]);

  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        aria-keyshortcuts={isApplePlatform() ? "Meta+K" : "Control+K"}
        className="w-9 justify-start bg-muted px-0 font-normal text-muted-foreground shadow-none hover:bg-muted hover:text-foreground has-[>svg:first-child]:ps-0 max-sm:justify-center sm:w-44 sm:px-3 sm:has-[>svg:first-child]:ps-3 xl:w-64"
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
        onOpenChange={(next) => {
          if (next) setSearch("");
          setOpen(next);
        }}
        shortcut={SHORTCUT}
        title="Search documentation"
        description="Type to find a component or guide, then press Enter."
        label="Search documentation"
        shouldFilter={false}
        onCloseAutoFocus={(event) => {
          // Navigate once the palette has released focus, so the new page heading can take it.
          const path = destination.current;
          destination.current = null;
          if (!path || path === currentPath) return;
          event.preventDefault();
          window.location.hash = href(path);
        }}
      >
        <CommandInput
          placeholder="Search components and guides…"
          value={search}
          onValueChange={setSearch}
        />
        <CommandList>
          <CommandEmpty>No pages match. Try a component name such as “dialog”.</CommandEmpty>
          {results.map((group) => (
            <CommandGroup key={group.title} heading={group.title}>
              {group.items.map(({ item }) => (
                <CommandItem
                  key={item.path}
                  value={item.path}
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
