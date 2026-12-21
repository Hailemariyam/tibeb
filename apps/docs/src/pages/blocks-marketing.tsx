import { BlockPreview } from "../components/block-preview.js";
import { CodeBlock, InlineCode } from "../components/code-block.js";
import {
  AccessibilityNotes,
  DocPage,
  ImportSection,
  Prose,
  Section,
} from "../components/doc-page.js";
import { PropsTable } from "../components/props-table.js";

const composeCode = `<SiteLayout header={<SiteHeader … />} footer={<SiteFooter … />}>
  <HeroSection title="…" actions={…} media={<Screenshot />} />
  <LogoCloud title="Trusted by…" logos={customers} />
  <FeatureSection id="features" tone="muted" features={features} />
  <TestimonialSection testimonials={quotes} />
  <PricingSection id="pricing" plans={plans} currency="ETB" />
  <FaqSection items={questions} />
  <CtaSection title="…" actions={…} />
</SiteLayout>`;

const sectionCode = `// Your own block in the same frame: spacing, width, tone and a named landmark.
<Section aria-labelledby="awards" tone="muted" width="narrow">
  <SectionHeader titleId="awards" eyebrow="Recognition" title="Awards" />
  <AwardsList />
</Section>`;

export function MarketingBlocksPage() {
  return (
    <DocPage
      eyebrow="Blocks"
      title="Marketing blocks"
      description="Full-width sections for websites and landing pages: hero, logos, features, numbers, testimonials, FAQ and calls to action. Stack them in any order; each one adapts to its own width."
    >
      <Prose>
        <p>
          A landing page is a stack of these blocks: a hero, proof that people use the product, what
          it does, and a call to action. Every preview below is live. Switch between Desktop, Tablet
          and Phone, or drag the handle beside it: blocks respond to their own width, not the
          window’s, so they also fit sidebars, dialogs and narrow columns.
        </p>
      </Prose>
      <ImportSection
        code={`import {
  CtaSection,
  FaqSection,
  FeatureHighlight,
  FeatureSection,
  HeroSection,
  LogoCloud,
  NewsletterSection,
  StatsSection,
  TestimonialSection,
} from "@tibeb-ui/blocks";`}
      />
      <Section
        title="Composing a page"
        description="Blocks are content-only: pass text, data and actions. The landing page example builds a whole site this way."
      >
        <CodeBlock code={composeCode} label="A landing page from blocks" />
      </Section>
      <BlockPreview
        name="blocks/hero-centered"
        title="Hero"
        description="The opening block, centered or split beside a product image. Its heading is level 1 by default; HeroBadge makes an announcement pill."
      />
      <BlockPreview
        name="blocks/features"
        title="Features"
        description="A grid of features in two, three or four columns, plain or in cards. Items with an href get a “Learn more” link named after the feature."
      />
      <BlockPreview
        name="blocks/stats-logos"
        title="Logos and numbers"
        description="LogoCloud shows customers by logo or wordmark, with each name read aloud. StatsSection is a description list, so each number is read with what it measures."
      />
      <BlockPreview
        name="blocks/testimonials"
        title="Testimonials"
        description="A grid of quotes, or a featured quote above the rest. Ratings are read as “Rated 5 out of 5”."
      />
      <BlockPreview
        name="blocks/faq"
        title="FAQ"
        description="Questions on native details elements: they open without JavaScript, announce their state and are found by find-in-page. exclusive keeps one open at a time."
      />
      <BlockPreview
        name="blocks/cta"
        title="Calls to action"
        description="CtaSection closes a page on a brand-colored panel. NewsletterSection validates the address, calls onSubscribe and confirms in place; throw to show a message."
      />
      <Section
        title="Your own blocks"
        description="Section and SectionHeader are the frame every block uses."
      >
        <CodeBlock code={sectionCode} label="A custom block" />
      </Section>
      <Section title="Shared props">
        <PropsTable
          caption="Props most blocks take"
          rows={[
            {
              name: "eyebrow / title / description",
              type: "ReactNode",
              description:
                "The block's heading. The title is a level 2 heading, level 1 in the hero.",
            },
            {
              name: "tone",
              type: '"default" | "muted" | "primary"',
              default: '"default"',
              description: "The band's background. Alternate default and muted to separate blocks.",
            },
            {
              name: "id",
              type: "string",
              description: "An anchor for in-page links, such as #pricing.",
            },
            {
              name: "labels",
              type: "object",
              description: "Text the block writes itself, for translation.",
            },
          ]}
        />
        <Prose>
          <p>
            Blocks name themselves with their heading, so each one is a region landmark that screen
            reader users can jump between. Links inside them go through{" "}
            <InlineCode>LinkProvider</InlineCode>, so your router handles them.
          </p>
        </Prose>
      </Section>
      <AccessibilityNotes
        items={[
          "Each block is a section named by its heading, and headings follow one outline: the hero's h1, block h2s and item h3s.",
          "Decorative icons and backgrounds are hidden from screen readers; logos are announced by company name.",
          "The primary-toned panels keep text in the primary foreground color, without overlays that would weaken its contrast.",
          "Blocks respond to their own width with container queries, so they also work in narrow columns and previews.",
        ]}
      />
    </DocPage>
  );
}
