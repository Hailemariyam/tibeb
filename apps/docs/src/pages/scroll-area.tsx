import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function ScrollAreaPage() {
  return (
    <DocPage
      eyebrow="Layout"
      title="Scroll area"
      description="A fixed-size box whose content scrolls behind thin, themed scrollbars, with native scrolling and keyboard access."
    >
      <ImportSection code={`import { ScrollArea, ScrollBar } from "@tibeb-ui/ui";`} />
      <Section
        title="Vertical list"
        description="Give the root a height. aria-labelledby points the scrolling region at the visible title, and Tab reaches it so the arrow keys can scroll. Hover the list to see the scrollbar."
      >
        <Example name="scroll-area/release-notes" />
      </Section>
      <Section
        title="Horizontal gallery"
        description='orientation="horizontal" renders only the horizontal scrollbar. Lay the content out in a row with w-max so it keeps its width; on a phone it scrolls inside the box, never the page.'
      >
        <Example name="scroll-area/gallery" />
      </Section>
      <Section
        title="Both directions"
        description='orientation="both" scrolls a wide table in a short box. type="always" keeps both scrollbars visible, and sticky header cells stay in place while the rows move.'
      >
        <Example name="scroll-area/both" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="ScrollArea props"
          rows={[
            {
              name: "orientation",
              type: '"vertical" | "horizontal" | "both"',
              default: '"vertical"',
              description: "Which way the content scrolls, and so which scrollbars render.",
            },
            {
              name: "type",
              type: '"hover" | "auto" | "always" | "scroll"',
              default: '"hover"',
              description:
                "When the scrollbars show: while hovered, whenever the content overflows, always, or while scrolling.",
            },
            {
              name: "aria-label / aria-labelledby",
              type: "string",
              description:
                "Names the scrolling viewport, which then becomes a region that screen readers announce on focus.",
            },
            {
              name: "tabIndex",
              type: "number",
              default: "0",
              description:
                "Keeps the viewport in the tab order so the keyboard can scroll it. Use -1 only when the content has its own focusable elements.",
            },
            {
              name: "viewportClassName / viewportRef",
              type: "string · Ref<HTMLDivElement>",
              description:
                "Classes for the scrolling element, and a ref to read or set its scroll position.",
            },
            {
              name: "scrollHideDelay / dir",
              type: 'number · "ltr" | "rtl"',
              default: "600",
              description:
                "Milliseconds before hover and scroll scrollbars fade out; the direction, which puts the vertical scrollbar on the left in right-to-left layouts.",
            },
          ]}
        />
        <PropsTable
          caption="ScrollBar props"
          rows={[
            {
              name: "orientation",
              type: '"vertical" | "horizontal"',
              default: '"vertical"',
              description:
                "Render it inside ScrollArea only to add a scrollbar the ScrollArea's orientation leaves out, for code written for shadcn/ui.",
            },
            {
              name: "className",
              type: "string",
              description: "Classes for the track, such as a wider w-3 for a long list.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "The browser does the scrolling, so wheel, touch, trackpad and keyboard scrolling all work as usual.",
          "The viewport joins the tab order with a visible, inset focus ring, so keyboard users can scroll it with the arrow keys, Page Up, Page Down, Home and End.",
          "Name it with aria-label or aria-labelledby. A named viewport is announced as a region, so people know what they are scrolling.",
          "The drawn scrollbars are visual only, with no role; screen readers follow the native scroll position.",
          "In Windows High Contrast mode the thumb uses the system text color so it stays visible.",
        ]}
      />
    </DocPage>
  );
}
