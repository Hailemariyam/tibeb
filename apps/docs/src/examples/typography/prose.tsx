import { Link, LinkProvider, Prose } from "@tibeb-ui/ui";
import { PreviewLink } from "../website/kuraz-content";

// Content from a CMS or Markdown: Prose styles elements it didn't render.
export default function ProseExample() {
  return (
    <LinkProvider linkComponent={PreviewLink}>
      <Prose className="w-full">
        <h2>Getting paid by mobile money</h2>
        <p>
          Customers can pay any invoice from their phone. When they do, Kuraz marks the invoice{" "}
          <strong>paid</strong> and sends the money to your bank the same working day.
        </p>
        <ol>
          <li>
            Open the invoice and choose <em>Send</em>.
          </li>
          <li>
            Your customer taps the link and confirms with their PIN. See{" "}
            <Link href="/help/fees">fees</Link> for the cost.
          </li>
        </ol>
        <blockquote>Same-day payouts changed how we plan the month. — Tana Freight</blockquote>
        <h3>Fees</h3>
        <p>
          1.5% per payment, shown before you send. Use <code>KZ-FEES</code> in support tickets about
          fees.
        </p>
      </Prose>
    </LinkProvider>
  );
}
