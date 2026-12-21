import { EmptyState } from "@tibeb-ui/feedback";
import { Badge, Input } from "@tibeb-ui/ui";
import { ArrowUpRight, Search } from "lucide-react";
import { useDeferredValue, useState } from "react";
import pages from "virtual:page-meta";
import { DocPage, Section } from "../components/doc-page.js";
import { navigation } from "../nav.js";
import { href } from "../router.js";

/** Sidebar groups that hold components, in the order the overview lists them. */
const COMPONENT_GROUPS = [
  "Actions",
  "Forms",
  "Data display",
  "Charts",
  "AI",
  "Feedback",
  "Overlays",
  "Navigation",
  "Layout",
];

/** Components added in the v0.3 design refresh, marked "New" for now, with every AI page. */
const NEW_PATHS = new Set([
  "/components/accordion",
  "/components/button-group",
  "/components/carousel",
  "/components/code-block",
  "/components/collapsible",
  "/components/hover-card",
  "/components/input-group",
  "/components/item",
  "/components/kbd",
  "/components/menubar",
  "/components/native-select",
  "/components/resizable",
  "/components/scroll-area",
  "/components/sidebar",
  "/components/table",
  "/components/toggle",
  "/components/toggle-group",
]);

const groups = COMPONENT_GROUPS.flatMap((title) => {
  const group = navigation.find((candidate) => candidate.title === title);
  return group ? [group] : [];
});
const total = groups.reduce((count, group) => count + group.items.length, 0);

/** Every component on one page, grouped like the sidebar, with a filter. */
export function ComponentsIndexPage() {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const needle = deferredQuery.trim().toLowerCase();
  const filtered = groups
    .map((group) => ({
      title: group.title,
      items: group.items.filter((item) => {
        if (!needle) return true;
        const description = pages[item.path]?.description ?? "";
        return `${item.title} ${description} ${group.title}`.toLowerCase().includes(needle);
      }),
    }))
    .filter((group) => group.items.length > 0);
  const shown = filtered.reduce((count, group) => count + group.items.length, 0);

  return (
    <DocPage
      eyebrow="Components"
      title="Components"
      description="Every component on one page, from buttons to kanban boards and Ethiopian calendars. Each one follows your theme, works right to left and passes WCAG 2.2 AA."
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            aria-label="Filter components"
            placeholder="Filter components…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="ps-9"
          />
        </div>
        <p aria-live="polite" className="text-sm text-muted-foreground tabular-nums">
          {needle ? `${shown} of ${total} components` : `${total} components`}
        </p>
      </div>

      {filtered.map((group) => (
        <Section key={group.title} title={group.title}>
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {group.items.map((item) => (
              <li key={item.path}>
                <a
                  href={href(item.path)}
                  className="group flex h-full flex-col gap-1.5 rounded-xl border bg-surface p-4 shadow-xs transition-colors duration-150 outline-none hover:border-foreground/20 hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
                >
                  <span className="flex items-center gap-2 text-sm font-medium">
                    {item.title}
                    {NEW_PATHS.has(item.path) || item.path.startsWith("/ai/") ? (
                      <Badge size="sm" tone="primary" appearance="soft">
                        New
                      </Badge>
                    ) : null}
                    <ArrowUpRight
                      aria-hidden="true"
                      className="ms-auto size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none rtl:-scale-x-100"
                    />
                  </span>
                  <span className="line-clamp-2 text-sm leading-6 text-muted-foreground">
                    {pages[item.path]?.description}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </Section>
      ))}

      {shown === 0 ? (
        <EmptyState
          title="No components match"
          description={`Nothing matches “${deferredQuery.trim()}”. Try a shorter word, such as “date” or “menu”.`}
        />
      ) : null}
    </DocPage>
  );
}
