import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function BreadcrumbPage() {
  return (
    <DocPage
      eyebrow="Navigation"
      title="Breadcrumb"
      description="Shows where the current page sits in the site hierarchy, with a link to each level above it. Long paths collapse into a menu, and separators flip in right-to-left layouts."
    >
      <ImportSection
        code={`import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@tibeb-ui/navigation";`}
      />
      <Section
        title="Page header"
        description="Breadcrumbs sit above the page title. Links take an icon; keep a text name for screen readers when the label hides on small screens."
      >
        <Example name="breadcrumb/basic" />
      </Section>
      <Section
        title="Collapsed with a custom separator"
        description="Long paths collapse middle levels into a menu so every level stays reachable. Pass any icon as the separator's children."
      >
        <Example name="breadcrumb/collapsed" />
      </Section>
      <Section
        title="Switch between siblings"
        description="A menu on one level jumps to the pages beside it, such as other reports, without going back up."
      >
        <Example name="breadcrumb/dropdown" />
      </Section>
      <Section
        title="Right to left"
        description="In right-to-left layouts the path reads from the right and the chevrons point the other way. Translate the landmark name with aria-label."
      >
        <Example name="breadcrumb/rtl" />
      </Section>
      <Section
        title="Props"
        description="Each part also accepts the native attributes of the element it renders: nav, ol, li, a and span."
      >
        <PropsTable
          caption="Breadcrumb parts"
          rows={[
            {
              name: "Breadcrumb aria-label",
              type: "string",
              default: '"Breadcrumb"',
              description: "Name of the navigation landmark. Translate it for your locale.",
            },
            {
              name: "BreadcrumbLink asChild",
              type: "boolean",
              default: "false",
              description: "Render your router's link component with breadcrumb styling.",
            },
            {
              name: "BreadcrumbPage",
              type: "span",
              description: 'The current page. Not a link; marked with aria-current="page".',
            },
            {
              name: "BreadcrumbSeparator children",
              type: "ReactNode",
              default: "Chevron",
              description: "Custom separator icon.",
            },
            {
              name: "BreadcrumbEllipsis label",
              type: "string",
              default: '"More pages"',
              description: "Screen reader text for collapsed levels.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "Renders a nav landmark with an ordered list. The current page has aria-current=page and is not a link.",
          "Separators are hidden from assistive technology and flip in right-to-left layouts.",
          <>
            Put the ellipsis inside a button (for example a{" "}
            <InlineCode>DropdownMenuTrigger</InlineCode>) so collapsed levels can be reached.
          </>,
        ]}
      />
    </DocPage>
  );
}
