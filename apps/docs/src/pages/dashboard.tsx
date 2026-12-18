import { CodeBlock, InlineCode } from "../components/code-block.js";
import {
  AccessibilityNotes,
  DocPage,
  ImportSection,
  Prose,
  Section,
} from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

const quickStart = `import { createDashboard, DashboardShell, DashboardPage } from "@tibeb-ui/dashboard";
import { ThemeProvider } from "@tibeb-ui/themes";
import { Banknote, ClipboardCheck, LayoutDashboard } from "lucide-react";

export const dashboard = createDashboard({
  brand: { name: "Kaleb Lending", titleTemplate: "%s · Kaleb Lending" },
  layout: { type: "sidebar", sidebar: "collapsible", header: true, breadcrumbs: true },
  appearance: { theme: "light", preset: "enterprise", density: "comfortable", radius: "medium" },
  navigation: [
    {
      title: "Lending",
      items: [
        { label: "Overview", icon: "layout-dashboard", href: "/" },
        { label: "Applications", icon: "clipboard-check", href: "/applications", permission: "applications:review" },
        { label: "Loans", icon: "banknote", href: "/loans", badge: { value: 38, label: "38 overdue", tone: "destructive" } },
      ],
    },
  ],
  icons: { "layout-dashboard": LayoutDashboard, "clipboard-check": ClipboardCheck, banknote: Banknote },
});

export function App({ session }) {
  return (
    <ThemeProvider theme={dashboard.theme} defaultMode={dashboard.defaultMode}>
      <DashboardShell
        dashboard={dashboard}
        currentPath={location.pathname}
        onNavigate={(href) => router.push(href)}
        access={session.access}
        user={session.user}
      >
        <DashboardPage title="Overview" description="Portfolio health, updated every 15 minutes.">
          {/* page content */}
        </DashboardPage>
      </DashboardShell>
    </ThemeProvider>
  );
}`;

const routerLink = `import { Link, Outlet, useLocation } from "react-router";
import type { DashboardLinkComponent } from "@tibeb-ui/dashboard";

// Your router's link, so navigation keeps client-side routing, prefetching and active state.
const RouterLink: DashboardLinkComponent = ({ href, ...props }) => <Link to={href} {...props} />;

export function Layout() {
  const { pathname } = useLocation();
  return (
    <DashboardShell dashboard={dashboard} currentPath={pathname} linkComponent={RouterLink}>
      <Outlet />
    </DashboardShell>
  );
}`;

export function DashboardOverviewPage() {
  return (
    <DocPage
      eyebrow="Dashboard"
      title="Dashboard engine"
      description="A complete application shell from one configuration: navigation in any of six layouts, a header with search, notifications, theme and account menus, breadcrumbs, a drawer on small screens and customizable widgets. The same engine runs any number of applications; only the configuration changes."
    >
      <ImportSection
        code={`import { createDashboard, DashboardShell, DashboardPage, DashboardWidget } from "@tibeb-ui/dashboard";

/* In your CSS, after @tibeb-ui/ui/styles.css: */
@import "@tibeb-ui/dashboard/styles.css";`}
      />
      <Section
        title="A lending back office"
        description="Sidebar layout with a collapsible sidebar, the Enterprise preset, role-filtered navigation, badges, a workspace switcher, notifications, search with actions (the search button opens it) and a user menu. Narrow the window to see the navigation move into a drawer."
      >
        <Example name="dashboard/lending" className="p-0 sm:p-0" />
      </Section>
      <Section
        title="Same engine, other applications"
        description="A restaurant point of sale with sections in a top bar, and a freight operator with split navigation. Each is a different configuration passed to the same DashboardShell."
      >
        <Example name="dashboard/restaurant" className="p-0 sm:p-0" />
        <Example name="dashboard/logistics" className="p-0 sm:p-0" />
      </Section>
      <Section title="Quick start">
        <Prose>
          <p>
            Describe the application once with <InlineCode>createDashboard</InlineCode>. It checks
            the configuration as soon as it runs, with errors that name the problem, and returns a
            resolved dashboard. Pass it to <InlineCode>DashboardShell</InlineCode> with the current
            path from your router and what the signed-in user may access. Wrap each page in{" "}
            <InlineCode>DashboardPage</InlineCode> for its breadcrumbs, heading and document title.
          </p>
        </Prose>
        <CodeBlock code={quickStart} label="Creating a dashboard" />
      </Section>
      <Section
        title="Routing"
        description="The engine is router-agnostic and never fetches data. Give it the current path, then either a navigate function or your router's link component."
      >
        <Prose>
          <p>
            With <InlineCode>onNavigate</InlineCode>, plain clicks on dashboard links call it, and
            modified clicks (new tab, new window) keep the browser's behavior. With{" "}
            <InlineCode>linkComponent</InlineCode>, the dashboard renders your router's link for
            every internal href. With neither, links load pages normally, which suits server-
            rendered applications.
          </p>
        </Prose>
        <CodeBlock code={routerLink} label="Using a router's link component" />
      </Section>
      <Section title="Access is presentation, not security">
        <Prose>
          <p>
            Items and groups can require a <InlineCode>permission</InlineCode> (all listed are
            needed), one of several <InlineCode>roles</InlineCode>, or a{" "}
            <InlineCode>feature</InlineCode> flag. The dashboard hides what the user cannot use, so
            menus, search and widgets stay relevant. Hiding a link does not protect the page or its
            data: anyone can type a URL or call your API. Authorize every request on the server, and
            treat these rules as a copy of decisions the server already enforces.
          </p>
        </Prose>
      </Section>
      <Section title="createDashboard options">
        <PropsTable
          caption="createDashboard configuration"
          rows={[
            {
              name: "brand",
              type: "{ name; logo?; href?; titleTemplate? }",
              description:
                'The application name (required), a logo image URL or element, where it links, and a document title pattern such as "%s · Kaleb Lending".',
            },
            {
              name: "layout",
              type: "DashboardLayoutConfig",
              default: '{ type: "sidebar", sidebar: "collapsible" }',
              description:
                "Layout type, sidebar mode, header and breadcrumbs, contained or full-width content, and a storage key for the collapsed sidebar. See Layouts.",
            },
            {
              name: "navigation",
              type: "NavGroupConfig[]",
              description:
                "Groups of items, nested as deep as you need, with icons, badges and access rules. See Navigation.",
            },
            {
              name: "header",
              type: "{ search?; themeSwitcher?; notifications?; userMenu?; workspaceSwitcher? }",
              default: "all true",
              description:
                "Which header tools to show. Each also needs its data, such as user for the user menu.",
            },
            {
              name: "appearance",
              type: "{ theme?; preset?; density?; radius?; colors? }",
              description:
                "Builds dashboard.theme for your ThemeProvider, and dashboard.defaultMode from theme.",
            },
            {
              name: "widgets",
              type: "WidgetConfig[]",
              description: "Widgets people can show, hide and reorder. See Widgets.",
            },
            {
              name: "icons",
              type: "Record<string, IconComponent>",
              description:
                'Lets navigation name icons as strings ("users"), so it can be stored or sent as JSON.',
            },
            {
              name: "footer",
              type: "{ text?; links? }",
              description: "An optional footer below the page content.",
            },
            {
              name: "labels",
              type: "Partial<DashboardLabels>",
              description:
                "Every piece of interface text, for translation: “Open navigation”, “Search”, “Notifications, 3 unread” and so on.",
            },
          ]}
        />
      </Section>
      <Section title="DashboardShell props">
        <PropsTable
          caption="DashboardShell props"
          rows={[
            {
              name: "dashboard",
              type: "Dashboard",
              description: "The result of createDashboard.",
            },
            {
              name: "currentPath",
              type: "string",
              description:
                "The current path from your router. Drives the active item, breadcrumbs and open sections.",
            },
            {
              name: "onNavigate / linkComponent",
              type: "(href) => void · DashboardLinkComponent",
              description: "How links navigate. See Routing.",
            },
            {
              name: "access",
              type: "{ permissions?; roles?; features? }",
              description:
                "What the user may see. Permissions and roles are lists or functions; features are a list or a record of flags. Leave it out and rules that require something hide their item.",
            },
            {
              name: "user / userMenuItems / onSignOut",
              type: "DashboardUser · UserMenuItem[] · () => void",
              description: "The account menu.",
            },
            {
              name: "notifications",
              type: "DashboardNotification[]",
              description:
                "With onNotificationRead, onAllNotificationsRead, onNotificationSelect and notificationsFooter.",
            },
            {
              name: "workspaces / workspace",
              type: "DashboardWorkspace[] · string",
              description: "With onWorkspaceChange and onCreateWorkspace.",
            },
            {
              name: "commands",
              type: "DashboardCommand[]",
              description: "Actions in the command palette after the pages, with access rules.",
            },
            {
              name: "headerActions / sidebarBottom",
              type: "ReactNode",
              description: "Extra header content, and content at the foot of the sidebar.",
            },
            {
              name: "sidebarCollapsed",
              type: "boolean",
              description:
                "Controlled collapsed sidebar, with defaultSidebarCollapsed and onSidebarCollapsedChange.",
            },
            {
              name: "scopeTheme",
              type: "boolean",
              default: "false",
              description:
                "Apply the appearance theme to this dashboard only, overlays included, instead of through your ThemeProvider.",
            },
            {
              name: "landmarks / shortcuts",
              type: "boolean",
              default: "true",
              description:
                "Render a main landmark, and enable Ctrl/⌘+K and Ctrl/⌘+B. Turn them off when embedding a dashboard in another page.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "A “Skip to content” button comes first and moves focus to the page content.",
          "Navigation is a nav landmark; the current page has aria-current=“page”, and sections containing it open on their own.",
          "After navigation, the content scrolls to the top and takes focus, so keyboard and screen reader users start on the new page.",
          "Badges have spoken labels (“12 waiting for review”), and links that open a new tab say so.",
          "On narrow screens the navigation moves into a drawer that traps focus and returns it to the page after you choose a link.",
          "The layout responds to its own width with container queries, so it works in a panel, beside other content and in right-to-left languages.",
        ]}
      />
    </DocPage>
  );
}
