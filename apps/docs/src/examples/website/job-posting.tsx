import { toast } from "@tibeb-ui/feedback";
import { JobPostingPage } from "@tibeb-ui/pages";
import { LinkProvider } from "@tibeb-ui/ui";
import { jobs, PreviewLink, wait } from "./kuraz-content";

export default function JobPostingExample() {
  return (
    <LinkProvider linkComponent={PreviewLink}>
      <JobPostingPage
        job={jobs[0]!}
        backHref="/careers"
        privacyHref="/legal/candidate-privacy"
        locale="en-GB"
        onApply={async (values) => {
          // Upload the CV and create the candidate in your applicant tracking system.
          await wait(1200);
          toast.success("Application sent", { description: values.resume[0]?.name });
        }}
      >
        <p>
          Kuraz is used by 12,000 businesses to send invoices and get paid. You'll shape the web app
          they open every morning, with a small team that ships every week.
        </p>
        <h2>What you'll do</h2>
        <ul>
          <li>Build the invoice editor, payment pages and reports in React and TypeScript.</li>
          <li>Make the app fast on low-end Android phones and slow connections.</li>
          <li>Review code, mentor two engineers and help choose what we build next.</li>
        </ul>
        <h2>What you bring</h2>
        <ul>
          <li>Five or more years building web apps people rely on.</li>
          <li>Care for accessibility, performance and the details of forms.</li>
          <li>Amharic is a plus, not a requirement.</li>
        </ul>
        <h2>How we hire</h2>
        <p>
          A 30-minute call, a paid take-home task of about four hours, and a conversation with the
          team. We reply to every application within two weeks.
        </p>
      </JobPostingPage>
    </LinkProvider>
  );
}
