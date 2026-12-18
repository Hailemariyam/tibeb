import { CodeBlock, InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, Prose, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

const navigationExample = `navigation: [
  { items: [{ label: "Overview", href: "/", icon: LayoutDashboard }] },
  {
    title: "Lending",
    items: [
      { label: "Applications", href: "/applications", badge: { value: 12, label: "12 waiting for review" } },
      {
        label: "Loans", // no href: a heading that opens to show its pages
        items: [
          { label: "Active", href: "/loans/active" },
          { label: "Written off", href: "/loans/written-off", permission: "loans:write-off" },
        ],
      },
    ],
  },
  {
    title: "Branches",
    collapsible: true,
    items: [{ label: "Merkato", href: "/branches/merkato" }],
  },
  {
    title: "Administration",
    roles: ["admin"],
    items: [
      { label: "Settings", href: "/settings", items: [
        // Reached from the user menu: out of the sidebar, still in breadcrumbs.
        { label: "Profile", href: "/settings/profile", hidden: true },
      ] },
      { label: "NBE directives", href: "https://www.nbe.gov.et/directives/" }, // opens a new tab
    ],
  },
]`;

const helpers = `import { createAccessCheck, filterNavigation, findActiveTrail } from "@tibeb-ui/dashboard";

// The same rules outside the shell, for example to build a sitemap or a server-side menu.
const can = createAccessCheck(session.access);
const visible = filterNavigation(dashboard.navigation, can);
const trail = findActiveTrail(visible, "/loans/active/KL-2041"); // Loans › Active`;

export function DashboardNavigationPage() {
  return (
    <DocPage
      eyebrow="Dashboard"
      title="Navigation"
      description="Navigation is data: groups of items with icons, badges, nested pages and access rules. Every layout, the drawer, search and breadcrumbs read the same configuration."
    >
      <Section
        title="Roles, permissions and feature flags"
        description="Choose a role or turn on the feature flag. Items, whole groups and search results follow. Open Team as an administrator, then switch to Loan officer: the page answers that it is not available, as your server would."
      >
        <Example name="dashboard/access" />
      </Section>
      <Section title="Configuring navigation">
        <CodeBlock code={navigationExample} label="A navigation configuration" />
        <Prose>
          <p>
            Ids are derived from hrefs and labels, so you rarely need one. An item without an{" "}
            <InlineCode>href</InlineCode> is a heading for its <InlineCode>items</InlineCode>; it
            disappears when the user can see none of them. Absolute URLs are treated as external:
            they open in a new tab and say so. Only relative paths and http, https, mailto and tel
            links are accepted.
          </p>
        </Prose>
      </Section>
      <Section
        title="Active route detection"
        description="The item whose href best matches currentPath is active. Its parents are marked as the trail, their sections open, and breadcrumbs follow it."
      >
        <Prose>
          <ul>
            <li>
              An href matches its own path and every path below it, so{" "}
              <InlineCode>/loans/active</InlineCode> is active on{" "}
              <InlineCode>/loans/active/KL-2041</InlineCode>.
            </li>
            <li>
              The longest match wins, and an exact match beats a prefix. On a tie the deeper item
              wins, so a parent and its first child can share an href.
            </li>
            <li>
              <InlineCode>/</InlineCode> only matches itself. Set{" "}
              <InlineCode>exact: true</InlineCode> on any other item that should not match the paths
              below it.
            </li>
            <li>
              Query strings, fragments and trailing slashes are ignored, and hash routes such as{" "}
              <InlineCode>#/loans</InlineCode> are read as <InlineCode>/loans</InlineCode>.
            </li>
          </ul>
        </Prose>
        <CodeBlock code={helpers} label="Navigation helpers" />
      </Section>
      <Section title="Group options">
        <PropsTable
          caption="NavGroupConfig"
          rows={[
            { name: "title", type: "string", description: "The section heading." },
            {
              name: "items",
              type: "NavItemConfig[]",
              description: "The section's items.",
            },
            {
              name: "icon",
              type: "DashboardIcon",
              description: "The section's icon in the split layout's rail.",
            },
            {
              name: "collapsible / defaultOpen",
              type: "boolean",
              default: "false · true",
              description:
                "Let people fold the section away, and whether it starts open. It opens when the current page is inside.",
            },
            {
              name: "permission / roles / feature / hidden",
              type: "see items",
              description: "Access rules and hiding for the whole section.",
            },
          ]}
        />
      </Section>
      <Section title="Item options">
        <PropsTable
          caption="NavItemConfig"
          rows={[
            { name: "label", type: "string", description: "The item's name." },
            {
              name: "href",
              type: "string",
              description: "Where it goes. Required unless it only holds nested items.",
            },
            {
              name: "icon",
              type: "IconComponent | ReactElement | string",
              description: "A component, an element, or a name registered in the icons option.",
            },
            {
              name: "badge",
              type: "string | number | { value; label?; tone? }",
              description:
                "A count or short status. Give label when the value alone is unclear: “12 waiting for review”.",
            },
            {
              name: "items / defaultOpen",
              type: "NavItemConfig[] · boolean",
              description: "Nested pages, and whether they start shown.",
            },
            {
              name: "permission",
              type: "string | string[]",
              description: "Permissions the user must all have.",
            },
            { name: "roles", type: "string[]", description: "Roles; any one is enough." },
            { name: "feature", type: "string", description: "A feature flag that must be on." },
            {
              name: "hidden",
              type: "boolean",
              description:
                "Leave it out of menus and search but keep it for breadcrumbs and active detection.",
            },
            {
              name: "external / exact",
              type: "boolean",
              description:
                "Force new-tab behavior, and match only this exact path. External defaults to true for absolute URLs.",
            },
            {
              name: "description / keywords",
              type: "string · string[]",
              description: "Help search find the item, for example by synonyms.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "Navigation is a nav landmark named “Main”; rename it with labels.navigation.",
          "Each group's list is labelled by its title. Collapsible sections and nested items open with buttons that report aria-expanded.",
          "An item with both a page and children is a link plus a separate toggle named “Loans pages”, so neither action hides the other.",
          "The active page has aria-current=“page”; its ancestors stay highlighted so the location is visible at a glance.",
          "Badges are hidden from screen readers and replaced by their label, read after the item's name.",
          "Hidden items never appear in menus or search; filtering is presentation only, so authorize on the server.",
        ]}
      />
    </DocPage>
  );
}
