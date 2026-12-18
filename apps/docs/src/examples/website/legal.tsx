import { LegalPage } from "@tibeb-ui/pages";
import { Link, LinkProvider } from "@tibeb-ui/ui";
import { PreviewLink } from "./kuraz-content";

export default function LegalExample() {
  return (
    <LinkProvider linkComponent={PreviewLink}>
      <LegalPage
        title="Privacy policy"
        updatedAt="2026-12-01"
        effectiveAt="2027-01-01"
        locale="en-GB"
        // The docs use the URL hash for routing; your site can leave this on.
        syncHash={false}
        documents={[
          { label: "Privacy policy", href: "/legal/privacy" },
          { label: "Terms of service", href: "/legal/terms" },
          { label: "Cookie policy", href: "/legal/cookies" },
          { label: "Data processing", href: "/legal/dpa" },
        ]}
        currentHref="/legal/privacy"
        summary={
          <p>
            <strong>In short:</strong> we collect what we need to send your invoices and get you
            paid, we never sell it, and you can download or delete it at any time.
          </p>
        }
        sections={[
          {
            id: "collect",
            title: "Information we collect",
            content: (
              <>
                <p>We collect information you give us and information from using Kuraz:</p>
                <ul>
                  <li>Account details: your name, email, phone number and business name.</li>
                  <li>Invoice data: your customers, items, amounts and payment status.</li>
                  <li>Usage data: pages visited and features used, to improve the product.</li>
                </ul>
              </>
            ),
          },
          {
            id: "use",
            title: "How we use it",
            content: (
              <p>
                To run the service, process payments through our licensed partners, send the
                messages you ask us to send, prevent fraud and meet our legal obligations.
              </p>
            ),
          },
          {
            id: "share",
            title: "Who we share it with",
            content: (
              <p>
                Payment partners, hosting providers in the region and professional advisers, each
                under contract. We never sell personal information.
              </p>
            ),
          },
          {
            id: "keep",
            title: "How long we keep it",
            content: (
              <p>
                Invoices are kept for ten years, as tax law requires. Other data is deleted 90 days
                after you close your account.
              </p>
            ),
          },
          {
            id: "rights",
            title: "Your rights",
            content: (
              <p>
                You can access, correct, download or delete your information from{" "}
                <Link href="/settings/privacy">Settings → Privacy</Link>, or by writing to us.
              </p>
            ),
          },
        ]}
        contact={
          <p>
            Questions about this policy? Write to our data protection officer at{" "}
            <Link href="mailto:privacy@example.com">privacy@example.com</Link>.
          </p>
        }
      />
    </LinkProvider>
  );
}
