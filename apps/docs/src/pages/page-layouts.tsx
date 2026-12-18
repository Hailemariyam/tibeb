import { CodeBlock, InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

const setupCode = `/* Your stylesheet */
@import "tailwindcss";
@import "@tibeb-ui/themes/tailwind.css";
@import "@tibeb-ui/ui/styles.css";
@import "@tibeb-ui/layouts/styles.css";
@import "@tibeb-ui/pages/styles.css";
@import "@tibeb-ui/blocks/styles.css";`;

const siteCode = `<SiteLayout
  header={
    <SiteHeader
      brand={<Logo />}
      links={[{ label: "Tours", href: "/tours" }, { label: "About", href: "/about" }]}
      currentPath={location.pathname}
      actions={<Button asChild><Link unstyled href="/book">Book</Link></Button>}
    />
  }
  footer={<SiteFooter brand={<Logo />} columns={columns} legal="© 2026 Simien Trails" />}
>
  <HeroSection title="…" />
</SiteLayout>`;

export function PageLayoutsPage() {
  return (
    <DocPage
      eyebrow="Pages"
      title="Page layouts"
      description="Frames for pages that live outside the app shell: SiteLayout for websites, AuthLayout for sign-in and sign-up, StatusLayout for error and maintenance pages. They fill the screen, provide landmarks and adapt to their own width."
    >
      <ImportSection
        code={`import {
  AuthHighlights,
  AuthLayout,
  AuthQuote,
  SiteFooter,
  SiteHeader,
  SiteLayout,
  StatusLayout,
} from "@tibeb-ui/layouts";`}
      />
      <Section
        title="Site layout"
        description="A website frame: skip link, header, main content and footer. The header marks the current page and folds its links into a menu when narrow; this preview is phone-sized, so open the menu."
      >
        <Example name="layouts/site" />
        <CodeBlock code={siteCode} label="A website frame" />
      </Section>
      <Section
        title="Auth layout variants"
        description="Split puts the form beside a brand panel, which appears once the layout is 48rem wide. Centered places the form on a card; simple keeps it on the page background."
      >
        <Example name="layouts/auth-variants" className="block" />
      </Section>
      <Section
        title="Status layout"
        description="A calm, centered frame with the brand above and a note below, for error, maintenance and offline pages."
      >
        <Example name="layouts/status" className="block p-0 sm:p-0" />
      </Section>
      <Section title="Styles">
        <CodeBlock code={setupCode} label="Register the layouts and pages with Tailwind" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="SiteHeader props"
          rows={[
            {
              name: "brand",
              type: "ReactNode",
              description: "Your logo, linked to the home page.",
            },
            {
              name: "links",
              type: "{ label, href }[]",
              description: "The main navigation.",
            },
            {
              name: "currentPath",
              type: "string",
              description:
                "The current URL path. The matching link, or its section, is marked as the current page.",
            },
            {
              name: "actions",
              type: "ReactNode",
              description: "Sign in, sign up or a theme switch.",
            },
            {
              name: "sticky",
              type: "boolean",
              default: "true",
              description: "Keeps the header in view while scrolling.",
            },
          ]}
        />
        <PropsTable
          caption="SiteFooter props"
          rows={[
            { name: "brand / description", type: "ReactNode", description: "Who you are." },
            {
              name: "columns",
              type: "{ title, links }[]",
              description: "Link groups, each a named navigation landmark.",
            },
            {
              name: "social",
              type: "{ label, href, icon }[]",
              description: "Icon links, named by label.",
            },
            { name: "legal", type: "ReactNode", description: "Copyright and legal links." },
            {
              name: "children",
              type: "ReactNode",
              description: "Extra content beside the brand, such as a newsletter form.",
            },
          ]}
        />
        <PropsTable
          caption="AuthLayout props"
          rows={[
            {
              name: "variant",
              type: '"split" | "centered" | "simple"',
              default: '"split"',
              description: "How the form is framed.",
            },
            { name: "brand", type: "ReactNode", description: "Your logo, top start." },
            {
              name: "topAction",
              type: "ReactNode",
              description: "Top end, such as a link to the other auth page.",
            },
            {
              name: "aside",
              type: "ReactNode",
              description:
                "The split variant's brand panel: AuthQuote, AuthHighlights or your own.",
            },
            {
              name: "asidePosition",
              type: '"start" | "end"',
              default: '"end"',
              description: "Which side the panel is on. Follows the reading direction.",
            },
            { name: "footer", type: "ReactNode", description: "Legal links and copyright." },
            {
              name: "landmark",
              type: "boolean",
              default: "true",
              description:
                "Renders header, main and footer landmarks. Turn off inside another page.",
            },
          ]}
        />
        <PropsTable
          caption="StatusLayout props"
          rows={[
            { name: "brand", type: "ReactNode", description: "Your logo, above the content." },
            { name: "footer", type: "ReactNode", description: "A note below the content." },
            {
              name: "landmark",
              type: "boolean",
              default: "true",
              description: "Renders header, main and footer landmarks.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          <>
            Each layout renders one <InlineCode>main</InlineCode> landmark with header and footer
            around it, so the page has a clear structure without extra markup.
          </>,
          "SiteLayout starts with a skip link to the main content. The mobile menu button reports whether it is open, Escape closes the menu and returns focus to the button, and choosing a link closes it.",
          "The brand panel is decorative support for the form: it is hidden on narrow screens, and its quote and highlights are plain text that keeps AA contrast on the primary color.",
          "Layouts respond to their own width, so they work in a narrow column, a dialog or a full screen.",
        ]}
      />
    </DocPage>
  );
}
