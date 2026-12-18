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

const FULL_BLEED = "block p-0 sm:p-0";

export function ContactDocsPage() {
  return (
    <DocPage
      eyebrow="Pages"
      title="Contact page"
      description="A message form with topics and consent, other ways to get in touch, and office addresses. It validates in the browser and hands the message to your callback."
    >
      <ImportSection code={`import { ContactPage, type ContactValues } from "@tibeb-ui/pages";`} />
      <Section
        title="Example"
        description="Send a message to see the confirmation; an address ending in @blocked.example shows how a failure looks."
      >
        <Example name="website/contact" className={FULL_BLEED} />
      </Section>
      <Section title="Sending the message">
        <CodeBlock
          label="Connect your API"
          code={`<ContactPage
  topics={[{ value: "sales", label: "Sales" }, { value: "support", label: "Support" }]}
  privacyHref="/legal/privacy"
  onSubmit={async (values: ContactValues) => {
    const response = await fetch("/api/contact", { method: "POST", body: JSON.stringify(values) });
    if (!response.ok) throw new Error("We couldn't send your message. Try again in a minute.");
  }}
/>`}
        />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="ContactPage props"
          rows={[
            {
              name: "onSubmit",
              type: "(values: ContactValues) => void | Promise<void>",
              description: "Sends the message. Throw an Error to show its message above the form.",
            },
            {
              name: "topics",
              type: "{ value, label }[]",
              description: "A required topic select, for routing messages to the right team.",
            },
            {
              name: "collectCompany / collectPhone",
              type: "boolean",
              default: "false",
              description: "Optional fields.",
            },
            {
              name: "privacyHref",
              type: "string",
              description: "Adds a consent checkbox linking to your policy, required to send.",
            },
            {
              name: "channels",
              type: "ContactChannel[]",
              description: "{ icon, title, description, value, href } for email, phone or chat.",
            },
            {
              name: "offices",
              type: "ContactOffice[]",
              description: "{ name, address, hours, phone, email, mapHref }.",
            },
            { name: "labels", type: "Partial<ContactLabels>", description: "Every string." },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "Errors are linked to their fields and the first invalid field takes focus.",
          "After sending, focus moves to the confirmation, and “Send another message” returns it to the first field.",
          "Addresses use the address element; the directions link names the office and says it opens a new tab.",
        ]}
      />
    </DocPage>
  );
}

export function BlogDocsPage() {
  return (
    <DocPage
      eyebrow="Pages"
      title="Blog and article"
      description="A blog index with a featured post, categories, search and pagination, and an article page with a table of contents that follows the reader."
    >
      <ImportSection
        code={`import { ArticlePage, BlogPage, PostCard, type BlogPost } from "@tibeb-ui/pages";`}
      />
      <Section
        title="Blog index"
        description="All posts in the browser: the page searches, filters and pages them itself. Filtering hides the featured post and starts again at page 1."
      >
        <Example name="website/blog" className={FULL_BLEED} />
      </Section>
      <Section
        title="Posts from a server"
        description="With manual, pass the current page of posts and the total; the change callbacks tell you what to fetch. Loading shows placeholders and errors offer a retry."
      >
        <Example name="website/blog-server" className={FULL_BLEED} />
      </Section>
      <Section title="Post data">
        <CodeBlock
          label="BlogPost"
          code={`const post: BlogPost = {
  id: "reminders",
  title: "Writing payment reminders people answer",
  href: "/blog/payment-reminders",       // followed through LinkProvider
  excerpt: "Most late invoices aren't disputes…",
  category: "guides",                    // an id from categories
  author: { name: "Liya Mekonnen", role: "Customer success", avatarSrc: "/liya.jpg" },
  publishedAt: "2026-11-14",             // a Date or ISO string; dates stay in local time
  readingTime: 6,                        // minutes
  cover: <img src="/covers/reminders.jpg" alt="" />,
};`}
        />
      </Section>
      <Section
        title="Article"
        description="Pass the body as children: it is styled with Prose. Table of contents entries point at heading ids in the body."
      >
        <Example name="website/article" className={FULL_BLEED} />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="BlogPage props"
          rows={[
            { name: "posts", type: "BlogPost[]", description: "Newest first." },
            { name: "featured", type: "BlogPost", description: "Shown large on the first page." },
            { name: "categories", type: "{ id, label }[]", description: "Filter buttons." },
            { name: "pageSize", type: "number", default: "9", description: "Posts per page." },
            {
              name: "query / category / page",
              type: "controlled or default",
              description: "With onQueryChange, onCategoryChange and onPageChange.",
            },
            {
              name: "manual",
              type: "boolean",
              default: "false",
              description: "The server filters and pages; pass totalPosts.",
            },
            {
              name: "loading / error / onRetry",
              type: "boolean / string / () => void",
              description: "Request states.",
            },
            {
              name: "getPageHref",
              type: "(page) => string",
              description: "Crawlable pagination links.",
            },
          ]}
        />
        <PropsTable
          caption="ArticlePage props"
          rows={[
            {
              name: "title / description / category",
              type: "ReactNode",
              description: "The header.",
            },
            {
              name: "author / publishedAt / updatedAt / readingTime",
              type: "BlogAuthor / DateInput / number",
              description: "The byline.",
            },
            { name: "children", type: "ReactNode", description: "The body." },
            {
              name: "toc",
              type: "{ id, label, level }[]",
              description: "Beside the text on wide screens, above it on narrow ones.",
            },
            {
              name: "syncHash",
              type: "boolean",
              default: "true",
              description: "Write the section to the URL hash. Turn off with a hash router.",
            },
            {
              name: "shareUrl / tags / related",
              type: "string / ArticleTag[] / BlogPost[]",
              description: "Copy link, tag links and posts to read next.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "Each card is one link named by the post title, so lists aren't full of “Read more”.",
          "The category buttons report their pressed state, the result count is announced, and changing page moves focus to the top of the list.",
          "Table of contents links move focus to the heading as well as scrolling, and the current section is marked with aria-current.",
          "Dates use the time element with a machine-readable value.",
        ]}
      />
    </DocPage>
  );
}

export function CareersDocsPage() {
  return (
    <DocPage
      eyebrow="Pages"
      title="Careers"
      description="Open roles grouped by department with search and filters, and a job posting with an application form and CV upload."
    >
      <ImportSection
        code={`import { CareersPage, JobPostingPage, type JobOpening } from "@tibeb-ui/pages";`}
      />
      <Section
        title="Open positions"
        description="Children go between the introduction and the list: benefits, values or photos."
      >
        <Example name="website/careers" className={FULL_BLEED} />
      </Section>
      <Section
        title="Job posting"
        description="The description is styled with Prose. “Apply now” takes focus to the form; the CV is validated by type and size before onApply runs."
      >
        <Example name="website/job-posting" className={FULL_BLEED} />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="CareersPage props"
          rows={[
            {
              name: "jobs",
              type: "JobOpening[]",
              description:
                "{ id, title, href, department, location, employmentType, workplace, salary, postedAt }.",
            },
            {
              name: "onFiltersChange",
              type: "(filters) => void",
              description: "Search and filter changes, for analytics or the URL.",
            },
            {
              name: "generalApplicationHref",
              type: "string",
              description: "A link for people when no role fits.",
            },
          ]}
        />
        <PropsTable
          caption="JobPostingPage props"
          rows={[
            {
              name: "onApply",
              type: "(values: JobApplicationValues) => void | Promise<void>",
              description: "Receives the details and the CV as a File. Throw to show a message.",
            },
            {
              name: "resumeAccept / resumeMaxSize",
              type: "string / number",
              default: "PDF and Word, 5 MB",
              description: "CV limits, checked on drop and browse.",
            },
            {
              name: "collectPortfolio / collectCoverLetter",
              type: "boolean",
              default: "true",
              description: "Optional fields.",
            },
            {
              name: "privacyHref",
              type: "string",
              description: "A required consent checkbox for your candidate privacy notice.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "Roles are grouped under department headings, and each row is a single link named by the role.",
          "Filters are labelled selects and a search field; the number of matching roles is announced.",
          "After applying, focus moves to the confirmation.",
        ]}
      />
    </DocPage>
  );
}

export function LegalDocsPage() {
  return (
    <DocPage
      eyebrow="Pages"
      title="Legal pages"
      description="Privacy policies, terms and other legal documents: dated, numbered sections with a table of contents, links between documents and a clean printout."
    >
      <ImportSection code={`import { LegalPage, type LegalSection } from "@tibeb-ui/pages";`} />
      <Section
        title="Example"
        description="On wide screens the contents stay beside the text. Print hides the navigation."
      >
        <Example name="website/legal" className={FULL_BLEED} />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="LegalPage props"
          rows={[
            { name: "title", type: "ReactNode", description: "Such as “Terms of service”." },
            {
              name: "updatedAt / effectiveAt",
              type: "DateInput",
              description: "Shown under the title.",
            },
            {
              name: "sections",
              type: "{ id, title, content }[]",
              description: "Each id is the section's anchor.",
            },
            {
              name: "numbered",
              type: "boolean",
              default: "true",
              description: "Numbers sections so they can be cited.",
            },
            {
              name: "documents / currentHref",
              type: "LegalDocument[] / string",
              description: "Links to your other legal documents, with this one marked current.",
            },
            { name: "summary / contact", type: "ReactNode", description: "Before and after." },
          ]}
        />
        <Prose>
          <p>
            Section content is plain JSX, so it can come from a CMS or Markdown. Keep the{" "}
            <InlineCode>id</InlineCode> stable: people share links to sections.
          </p>
        </Prose>
      </Section>
      <AccessibilityNotes
        items={[
          "Each section is a region named by its heading; the contents and document links are separate, named navigations.",
          "The current document is marked with aria-current, and contents links move focus to the section heading.",
        ]}
      />
    </DocPage>
  );
}

export function AboutDocsPage() {
  return (
    <DocPage
      eyebrow="Pages"
      title="About page"
      description="An about page built from blocks: the story, numbers, values, a history timeline, the team and a call to action. Rearrange or replace any section."
    >
      <Section title="Example">
        <Example name="website/about" className={FULL_BLEED} />
      </Section>
      <AccessibilityNotes
        items={[
          "One h1 in the hero and an h2 for each block, so the page reads as an outline.",
          "The history is an ordered list, read in sequence with each date.",
          "Team links include the person's name, so “Profile” is never ambiguous.",
        ]}
      />
    </DocPage>
  );
}
