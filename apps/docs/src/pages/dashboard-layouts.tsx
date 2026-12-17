import { CodeBlock, InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, Prose, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

const customParts = `<DashboardShell dashboard={dashboard} currentPath={path} onNavigate={navigate}>
  {/* layout: { type: "custom" }: the shell gives context, theme and the outer frame. */}
  <div className="flex min-w-0 flex-1 flex-col">
    <DashboardHeader tools={<UserMenu user={user} />} />
    <div className="flex min-h-0 flex-1">
      <nav aria-label="Main" className="hidden w-56 border-e p-3 @3xl/dashboard:block">
        <NavTree groups={useDashboard().navigation} />
      </nav>
      <DashboardMain>{page}</DashboardMain>
      <ActivityPanel />
    </div>
  </div>
  <DashboardMobileNav />
</DashboardShell>`;

export function DashboardLayoutsPage() {
  return (
    <DocPage
      eyebrow="Dashboard"
      title="Layouts"
      description="Six layouts from one setting. The navigation, pages and header tools stay the same; layout.type decides where the navigation goes."
    >
      <Section
        title="Switching layouts"
        description="Choose a layout to rebuild the same school administration dashboard with it."
      >
        <Example name="dashboard/layouts" />
      </Section>
      <Section title="Layout types">
        <PropsTable
          caption="layout.type values"
          rows={[
            {
              name: '"sidebar"',
              type: "Default",
              description:
                "A vertical sidebar with the brand, grouped navigation and an optional workspace switcher. Use layout.sidebar for its mode.",
            },
            {
              name: '"horizontal"',
              type: "Few top-level pages",
              description:
                "Navigation across the header. Items with children open a menu listing them.",
            },
            {
              name: '"topbar"',
              type: "Sections with sub-pages",
              description:
                "Top-level sections in the header and the active section's pages in a second bar below it.",
            },
            {
              name: '"split"',
              type: "Many sections",
              description:
                "A rail of section icons beside a panel listing the chosen section's pages. Groups give the rail its icons.",
            },
            {
              name: '"full-width"',
              type: "Focused work",
              description:
                "No persistent navigation: a menu button opens it in a drawer, and content uses the full width.",
            },
            {
              name: '"custom"',
              type: "Anything else",
              description:
                "The shell provides context, theme, skip link and frame; you arrange the parts yourself.",
            },
          ]}
        />
      </Section>
      <Section
        title="Sidebar modes"
        description="layout.sidebar applies to the sidebar layout. In the collapsible mode, the button at the foot of the sidebar (or Ctrl/⌘+B) shrinks it to icons; labels then appear in tooltips and nested items in a flyout."
      >
        <PropsTable
          caption="layout.sidebar values"
          rows={[
            { name: '"expanded"', type: "Always labels", description: "No collapse button." },
            {
              name: '"collapsible"',
              type: "Default",
              description:
                "Labels, with a collapse button. Set layout.storageKey to remember the choice, or control it with sidebarCollapsed.",
            },
            {
              name: '"mini"',
              type: "Always icons",
              description: "Icons with tooltips. Give every top-level item an icon.",
            },
          ]}
        />
      </Section>
      <Section
        title="Custom layouts"
        description="A support desk with navigation under a full-width header and a live activity panel beside the content. On narrow screens, the panel hides and the menu button opens the same drawer as the built-in layouts."
      >
        <Example name="dashboard/custom-layout" className="p-0 sm:p-0" />
        <CodeBlock code={customParts} label="Arranging the dashboard parts" />
      </Section>
      <Section
        title="Responsive navigation"
        description="Below 48rem of its own width, every layout moves its navigation into a drawer opened from the header's menu button. Choosing a page closes the drawer and moves focus to the new content."
      >
        <Example name="dashboard/mobile" />
        <Prose>
          <p>
            The shell measures itself with container queries rather than the window, so the same
            dashboard works full screen, in a split view or inside a documentation page. Its root
            fills the viewport height by default (<InlineCode>h-dvh</InlineCode>) and scrolls the
            content area; pass a <InlineCode>className</InlineCode> to size it differently.
          </p>
        </Prose>
      </Section>
      <Section title="layout options">
        <PropsTable
          caption="DashboardLayoutConfig"
          rows={[
            {
              name: "type",
              type: '"sidebar" | "horizontal" | "topbar" | "split" | "full-width" | "custom"',
              default: '"sidebar"',
              description: "Where the navigation goes.",
            },
            {
              name: "sidebar",
              type: '"expanded" | "collapsible" | "mini"',
              default: '"collapsible"',
              description: "The sidebar's mode, for the sidebar layout.",
            },
            {
              name: "header",
              type: "boolean",
              default: "true",
              description:
                "Show the header on wide screens. Narrow screens always keep it for the menu button.",
            },
            {
              name: "breadcrumbs",
              type: "boolean",
              default: "true",
              description: "Show breadcrumbs above each DashboardPage title.",
            },
            {
              name: "content",
              type: '"contained" | "full"',
              default: '"contained", "full" for full-width',
              description: "Center page content at the page width, or use all of it.",
            },
            {
              name: "storageKey",
              type: "string",
              description: "Remember the collapsed sidebar in localStorage under this key.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "Each layout keeps the same order: skip link, navigation, header tools, then content.",
          "The collapse button's name says what it will do (“Collapse sidebar” or “Expand sidebar”), and Ctrl/⌘+B is announced through aria-keyshortcuts. The shortcut ignores text fields.",
          "In the mini sidebar, every link keeps its full name for screen readers; tooltips repeat it visually on hover and focus.",
          "The split layout's rail is a vertical tab list: arrow keys move between sections, and the panel is labelled by the section.",
          "The topbar marks the active section with aria-current, and its second bar is a separate navigation landmark named for the section.",
          "In right-to-left languages the sidebar, drawer and flyouts move to the right, and arrows flip.",
        ]}
      />
    </DocPage>
  );
}
