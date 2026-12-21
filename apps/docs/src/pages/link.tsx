import { CodeBlock, InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

const adapters = `// React Router: it takes \`to\`, so adapt the prop name.
function RouterLink({ href, ...props }: LinkComponentProps) {
  return <ReactRouterLink to={href} {...props} />;
}

// Next.js: its Link takes href and passes the rest to the anchor.
import NextLink from "next/link";
<LinkProvider linkComponent={NextLink}>…</LinkProvider>`;

export function LinkPage() {
  return (
    <DocPage
      eyebrow="Navigation"
      title="Link"
      description="A text link, and the one place to connect TIBEB to your router. Pages, blocks and layouts all render their links through LinkProvider."
    >
      <ImportSection
        code={`import { Link, LinkProvider, type LinkComponentProps } from "@tibeb-ui/ui";`}
      />
      <Section
        title="Text and button links"
        description="Link is an underlined text link. Inside Button asChild, add unstyled so the button's styles apply. Both go through the router here."
      >
        <Example name="link/router" />
      </Section>
      <Section
        title="External and quiet links"
        description="Mark a link that opens a new tab with an icon and hidden text. For fine print, override the color with className; keep the underline so it still reads as a link."
      >
        <Example name="link/variants" />
      </Section>
      <Section
        title="Connecting a router"
        description="linkComponent receives href and every anchor prop, ref included. Pass them all on so classes, focus styles and ARIA attributes survive."
      >
        <CodeBlock code={adapters} label="Router adapters" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="Link props"
          rows={[
            { name: "href", type: "string", description: "Where the link goes." },
            {
              name: "unstyled",
              type: "boolean",
              default: "false",
              description: "Drop the text-link styles, for links styled by a parent.",
            },
            { name: "...props", type: "anchor props", description: "Passed to the router link." },
          ]}
        />
        <PropsTable
          caption="LinkProvider props"
          rows={[
            {
              name: "linkComponent",
              type: "ComponentType<LinkComponentProps>",
              description: "Your router's link. Without a provider, links are plain anchors.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "Links are underlined, so they are recognisable without relying on color, and show a focus ring from the keyboard.",
          "Tell people when a link opens a new tab, with visually hidden text such as “(opens in a new tab)”.",
          <>
            Use a link to go somewhere and a button to do something. For a link that looks like a
            button, use <InlineCode>{"<Button asChild><Link unstyled>"}</InlineCode>: it keeps link
            semantics, so it opens in a new tab and reads as a link.
          </>,
        ]}
      />
    </DocPage>
  );
}
