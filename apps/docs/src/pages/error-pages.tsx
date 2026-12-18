import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function ErrorPagesPage() {
  return (
    <DocPage
      eyebrow="Pages"
      title="Error pages"
      description="Pages for when something goes wrong: not found, no access, server errors, planned maintenance and lost connections. Each says what happened in plain words and offers a way forward."
    >
      <ImportSection
        code={`import {
  ErrorPage,
  ForbiddenPage,
  MaintenancePage,
  NotFoundPage,
  OfflinePage,
  ServerErrorPage,
} from "@tibeb-ui/pages";`}
      />
      <Section
        title="Not found"
        description="A way home and back, an optional site search and a short list of popular pages."
      >
        <Example name="error-pages/not-found" />
      </Section>
      <Section
        title="No access"
        description="onRequestAccess lets people ask for permission without leaving the page; the result is announced."
      >
        <Example name="error-pages/forbidden" />
      </Section>
      <Section
        title="Server error"
        description="A retry, the way home and a reference to quote to support, with a copy button."
      >
        <Example name="error-pages/server-error" />
      </Section>
      <Section
        title="Maintenance"
        description="Shows when the work should end and counts down to it. Shown here in StatusLayout, the frame for standalone status pages."
      >
        <Example name="layouts/status" className="block p-0 sm:p-0" />
      </Section>
      <Section
        title="Offline"
        description="Follows the browser's connection by default and announces when it comes back. Pass online to use your own check."
      >
        <Example name="error-pages/offline" />
      </Section>
      <Section
        title="Any other status"
        description="ErrorPage is the frame the presets use. Give it a code or icon, a title, a description and actions."
      >
        <Example name="error-pages/custom" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="ErrorPage props"
          rows={[
            { name: "code", type: "string | number", description: "Shown large, such as 404." },
            {
              name: "icon",
              type: "ReactNode",
              description: "Shown instead of a code, for statuses without one.",
            },
            { name: "eyebrow", type: "ReactNode", description: "A short line above the title." },
            { name: "title", type: "ReactNode", description: "The page's level 1 heading." },
            { name: "description", type: "ReactNode", description: "What happened and why." },
            {
              name: "actions",
              type: "ReactNode",
              description: "Buttons or links, main one first.",
            },
            {
              name: "children",
              type: "ReactNode",
              description: "Extras below the actions, such as a search box or details.",
            },
          ]}
        />
        <PropsTable
          caption="Preset callbacks and links"
          rows={[
            {
              name: "NotFoundPage",
              type: "homeHref, onBack, onSearch, links",
              description: "onBack defaults to the browser history; pass null to hide it.",
            },
            {
              name: "ForbiddenPage",
              type: "onRequestAccess, switchAccountHref, homeHref",
              description: "Throw from onRequestAccess to show the message.",
            },
            {
              name: "ServerErrorPage",
              type: "onRetry, reference, statusHref, homeHref",
              description: "code defaults to 500; pass 502 or 503 for gateway errors.",
            },
            {
              name: "MaintenancePage",
              type: "until, formatTime, statusHref",
              description: "until is a Date or timestamp.",
            },
            {
              name: "OfflinePage",
              type: "online, onRetry",
              description: "online overrides the browser's report.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "The large status code is decorative and hidden from screen readers; the title says what happened.",
          <>
            Every preset takes <InlineCode>labels</InlineCode> for translations, and keeps its
            wording free of blame and jargon.
          </>,
          "Changes such as a sent access request or a restored connection are announced through a status message.",
          "The maintenance countdown is not a live region, so screen readers are not interrupted every second; the end time is read with the page.",
        ]}
      />
    </DocPage>
  );
}
