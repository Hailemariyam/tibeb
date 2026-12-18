import { CodeBlock, InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, Prose, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { ScrollRegion } from "../components/scroll-region.js";

const behavior: { area: string; rtl: string }[] = [
  {
    area: "Spacing, borders, corners, positions",
    rtl: "Mirror. Components use logical utilities (ms-, ps-, start-, border-s, rounded-e).",
  },
  {
    area: "Chevrons and arrows",
    rtl: "Mirror with rtl:rotate-180: Back points right, Next points left.",
  },
  {
    area: "Arrow keys",
    rtl: "Follow the reading direction in tabs, radio groups, sliders, menus, the calendar, tree view, rating and image gallery.",
  },
  {
    area: "Menus and drawers",
    rtl: 'Submenus open toward the end; side="start" drawers slide in from the right.',
  },
  {
    area: "Rich text editor",
    rtl: "Writes right to left with a mirrored toolbar, and restarts when the direction changes, keeping the content.",
  },
  {
    area: "Charts",
    rtl: "The plot stays left to right, so axes and time read the usual way; the title, legend, tooltip and table view follow the page.",
  },
  {
    area: "One-time codes",
    rtl: "Stay left to right: codes are digit sequences, which read left to right in Arabic and Hebrew too.",
  },
  {
    area: "Color picker area and sliders",
    rtl: "Stay left to right, like the color spaces they show.",
  },
  {
    area: "Code",
    rtl: 'Code blocks stay left to right; wrap inline code in dir="ltr" when it sits in right-to-left text.',
  },
];

export function DirectionPage() {
  return (
    <DocPage
      eyebrow="Foundations"
      title="Direction & RTL"
      description="Every TIBEB component works right to left. Set the direction once; layout, icons and keyboard behavior follow without editing a component."
    >
      <Section
        title="Set the direction"
        description="Render DirectionProvider near the root, around ThemeProvider."
      >
        <CodeBlock
          label="Right-to-left application"
          code={`import { ThemeProvider } from "@tibeb-ui/themes";
import { DirectionProvider } from "@tibeb-ui/ui";

export function Root({ locale }: { locale: "en" | "ar" | "am" }) {
  return (
    <DirectionProvider dir={locale === "ar" ? "rtl" : "ltr"}>
      <ThemeProvider theme={theme}>
        <App />
      </ThemeProvider>
    </DirectionProvider>
  );
}`}
        />
        <Prose>
          <ul className="list-disc space-y-2 ps-6">
            <li>
              <InlineCode>DirectionProvider</InlineCode> sets <InlineCode>dir</InlineCode> on{" "}
              <InlineCode>{"<html>"}</InlineCode>, so menus, dialogs and toasts that render in{" "}
              <InlineCode>document.body</InlineCode> follow too.
            </li>
            <li>
              It also tells the Radix-based components which way the arrow keys go. Without it, a
              Slider on a right-to-left page would move the wrong way.
            </li>
            <li>
              Server-rendered apps should render{" "}
              <InlineCode>{'<html dir="rtl" lang="ar">'}</InlineCode> themselves, so the first paint
              is already right.
            </li>
            <li>
              Try it on this site: open <strong>Customize</strong> in the header and choose{" "}
              <strong>Right to left</strong>. Every page switches.
            </li>
          </ul>
        </Prose>
      </Section>

      <Section
        title="Example"
        description="The same checkout step in English and Arabic. Switch languages, then try the arrow keys on the radio buttons and the slider."
      >
        <Example name="direction/checkout" />
      </Section>

      <Section title="What changes and what does not">
        <ScrollRegion label="Right-to-left behavior" className="rounded-lg border">
          <table className="w-full text-sm">
            <caption className="sr-only">How components behave right to left</caption>
            <thead className="bg-muted text-start text-xs text-muted-foreground">
              <tr>
                <th scope="col" className="px-4 py-2 text-start font-medium">
                  Area
                </th>
                <th scope="col" className="px-4 py-2 text-start font-medium">
                  Right to left
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {behavior.map((row) => (
                <tr key={row.area}>
                  <th scope="row" className="px-4 py-3 text-start align-top font-medium">
                    {row.area}
                  </th>
                  <td className="px-4 py-3 text-muted-foreground">{row.rtl}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollRegion>
      </Section>

      <Section
        title="Scoped direction"
        description="DirectionScope gives one region its own direction, for example a preview of an Arabic receipt inside an English admin screen."
      >
        <CodeBlock
          label="DirectionScope"
          code={`import { DirectionScope } from "@tibeb-ui/ui";

<DirectionScope dir="rtl" lang="ar" className="rounded-lg border p-4">
  <ReceiptPreview />
</DirectionScope>`}
        />
        <Prose>
          <p>
            Overlays render in <InlineCode>document.body</InlineCode>, outside the scope. Pass the
            scope element as their <InlineCode>container</InlineCode> when they must stay inside it.
          </p>
        </Prose>
      </Section>

      <Section title="Building direction-aware components">
        <CodeBlock
          label="Direction-aware component"
          code={`import { useDirection } from "@tibeb-ui/ui";
import { ChevronRight } from "lucide-react";

function NextLink({ children }: { children: React.ReactNode }) {
  // Logical utilities: ps- and border-s mean "left" in English and "right" in Arabic.
  return (
    <a className="inline-flex items-center gap-1 border-s-2 ps-3">
      {children}
      <ChevronRight aria-hidden="true" className="rtl:rotate-180" />
    </a>
  );
}

function useNextKey() {
  // For custom keyboard handling, ask which way "forward" is.
  return useDirection() === "rtl" ? "ArrowLeft" : "ArrowRight";
}`}
        />
        <Prose>
          <ul className="list-disc space-y-2 ps-6">
            <li>
              Use logical utilities (<InlineCode>ms-*</InlineCode>, <InlineCode>pe-*</InlineCode>,{" "}
              <InlineCode>start-*</InlineCode>, <InlineCode>border-s</InlineCode>,{" "}
              <InlineCode>rounded-e-*</InlineCode>, <InlineCode>text-start</InlineCode>), never{" "}
              <InlineCode>ml-*</InlineCode> or <InlineCode>left-*</InlineCode>.
            </li>
            <li>
              Flip icons that point along the reading direction with{" "}
              <InlineCode>rtl:rotate-180</InlineCode>. Leave icons that show real-world things (a
              clock, a play button, a check mark) alone.
            </li>
            <li>
              When a handler needs the direction of the element it runs on, read{" "}
              <InlineCode>getComputedStyle(element).direction</InlineCode>. That covers{" "}
              <InlineCode>DirectionProvider</InlineCode>, <InlineCode>DirectionScope</InlineCode>{" "}
              and a plain <InlineCode>dir</InlineCode> attribute.
            </li>
          </ul>
        </Prose>
      </Section>

      <AccessibilityNotes
        items={[
          <>
            Set <InlineCode>lang</InlineCode> together with <InlineCode>dir</InlineCode>, so screen
            readers pronounce the text in the right language.
          </>,
          "Arrow keys follow what people see: in right to left, the left arrow moves to the next item.",
          "Focus order follows the DOM, which matches the reading order in both directions.",
          "The documentation's end-to-end tests run every page right to left, checking accessibility and that nothing overflows sideways.",
        ]}
      />
    </DocPage>
  );
}
