import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, Prose, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";

export function LandingPagePage() {
  return (
    <DocPage
      eyebrow="Pages"
      title="Landing page"
      description="A complete product landing page for Kuraz, a fictional invoicing service, built only from TIBEB blocks and the site layout. Copy it, change the content and connect the links to your router."
    >
      <Section
        title="Live page"
        description="The header links scroll to their sections; other links show where they would go. Switch the billing period, open the FAQ or subscribe in the footer. Change the theme from the docs menu to restyle every block."
      >
        <Example name="landing/saas" className="block p-0 sm:p-0" />
      </Section>
      <Section title="How it is built">
        <Prose>
          <p>
            <InlineCode>SiteLayout</InlineCode> provides the skip link, header and footer. The page
            is a stack of blocks: a split hero with a product preview, a logo cloud, a feature grid,
            a feature highlight, stats on the brand color, featured testimonials, pricing with a
            comparison table, an FAQ and a closing call to action.
          </p>
          <p>
            Sections take an <InlineCode>id</InlineCode>, so header links such as{" "}
            <InlineCode>#pricing</InlineCode> jump to them. Prices, plans, testimonials and
            questions are plain data, so they can come from a CMS or your billing system.
          </p>
        </Prose>
      </Section>
      <AccessibilityNotes
        items={[
          "One h1 in the hero, an h2 for each block and h3s inside them, so the outline reads like a table of contents.",
          "Product previews made of components are marked as single images with a description, so screen readers hear the point rather than every number.",
          "On narrow screens the header navigation folds into a menu that closes on Escape and returns focus to its button.",
        ]}
      />
    </DocPage>
  );
}
