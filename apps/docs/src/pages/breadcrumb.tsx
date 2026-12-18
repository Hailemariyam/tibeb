import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function BreadcrumbPage() {
  return (
    <DocPage
      eyebrow="Navigation"
      title="Breadcrumb"
      description="Shows where the current page sits in the hierarchy, with links to each level."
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
      <Section title="Basic">
        <Example name="breadcrumb/basic" />
      </Section>
      <Section
        title="Collapsed with a custom separator"
        description="Long paths collapse middle levels into a menu so every level stays reachable."
      >
        <Example name="breadcrumb/collapsed" />
      </Section>
      <Section title="Props">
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
