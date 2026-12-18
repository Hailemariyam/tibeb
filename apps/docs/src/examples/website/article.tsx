import { ArticlePage } from "@tibeb-ui/pages";
import { Link, LinkProvider } from "@tibeb-ui/ui";
import { categories, Cover, posts, PreviewLink } from "./kuraz-content";

export default function ArticleExample() {
  return (
    <LinkProvider linkComponent={PreviewLink}>
      <ArticlePage
        title="Writing payment reminders people answer"
        description="Most late invoices aren't disputes: they're forgotten. Three reminders, sent at the right moments in the right tone, get most of them paid."
        category="Guides"
        author={{ name: "Liya Mekonnen", role: "Customer success" }}
        publishedAt="2026-11-14"
        updatedAt="2026-12-03"
        readingTime={6}
        cover={<Cover tone="accent" pattern="circles" />}
        backHref="/blog"
        shareUrl="https://example.com/blog/payment-reminders"
        // The docs use the URL hash for routing; your site can leave this on.
        syncHash={false}
        toc={[
          { id: "why", label: "Why invoices go unpaid" },
          { id: "timing", label: "When to send each reminder" },
          { id: "before", label: "Before the due date", level: 3 },
          { id: "after", label: "After the due date", level: 3 },
          { id: "tone", label: "Finding the tone" },
          { id: "automate", label: "Let Kuraz send them" },
        ]}
        tags={[
          { label: "Reminders", href: "/blog/tags/reminders" },
          { label: "Cash flow", href: "/blog/tags/cash-flow" },
        ]}
        related={posts.slice(0, 3)}
        categories={categories}
        locale="en-GB"
      >
        <p>
          When we looked at 40,000 overdue invoices, fewer than one in twenty had been disputed. The
          rest were sitting in someone's inbox, waiting for a nudge.
        </p>
        <h2 id="why">Why invoices go unpaid</h2>
        <p>
          The person who approves the payment is often not the person you sent the invoice to. It
          gets forwarded, then buried. A reminder brings it back to the top, and a good one makes
          paying the easiest thing to do.
        </p>
        <ul>
          <li>The invoice went to someone who left the company.</li>
          <li>It's waiting for an approval nobody asked for.</li>
          <li>The payment link expired, or there wasn't one.</li>
        </ul>
        <h2 id="timing">When to send each reminder</h2>
        <p>Three messages cover almost every case. Space them out so none feels like pressure.</p>
        <h3 id="before">Before the due date</h3>
        <p>
          Send a friendly note <strong>three days before</strong> the due date, with the amount and
          the payment link. Many customers pay right then.
        </p>
        <h3 id="after">After the due date</h3>
        <p>
          On the day after, a short message: the invoice is now due, here's the link. A week later,
          ask whether anything is holding it up. That question gets replies.
        </p>
        <blockquote>
          “Asking what's holding it up turned our silent customers into conversations.” — Abay
          Coffee
        </blockquote>
        <h2 id="tone">Finding the tone</h2>
        <p>
          Write the way you'd speak to the customer at your counter. Name the invoice, the amount
          and the date, and say thank you. Leave out phrases like <code>FINAL NOTICE</code>
          until you really mean it.
        </p>
        <h2 id="automate">Let Kuraz send them</h2>
        <p>
          Turn on <Link href="/help/reminders">automatic reminders</Link> in your invoice settings,
          and Kuraz sends all three for you, stopping as soon as the invoice is paid.
        </p>
      </ArticlePage>
    </LinkProvider>
  );
}
