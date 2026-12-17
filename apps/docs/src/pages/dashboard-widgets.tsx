import { CodeBlock, InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, Prose, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

const savingOnServer = `// Uncontrolled with localStorage:
const controller = useWidgetLayout({ widgets: dashboard.widgets, storageKey: "overview-widgets" });

// Or controlled, saved with the user's profile:
const controller = useWidgetLayout({
  widgets: dashboard.widgets,
  layout: profile.widgetLayout, // { order: string[]; hidden: string[] }
  onLayoutChange: (layout) => saveProfile({ widgetLayout: layout }),
});`;

export function DashboardWidgetsPage() {
  return (
    <DocPage
      eyebrow="Dashboard"
      title="Widgets"
      description="Cards for dashboard content with loading, error and empty states, and a grid people can rearrange: show, hide and reorder widgets, with the layout saved for next time."
    >
      <Section
        title="Widget states"
        description="Every widget has a heading and four states. The third card failed to load: “Try again” shows the loading state, then the content."
      >
        <Example name="dashboard/widget-states" />
      </Section>
      <Section
        title="Customizable grid"
        description="Choose Customize to show, hide and reorder widgets. The layout is saved in this browser; Reset returns to the configured default."
      >
        <Example name="dashboard/widgets" />
        <Prose>
          <p>
            Widgets are configuration: an id, a title, a size and optional access rules. Your{" "}
            <InlineCode>renderWidget</InlineCode> function draws each one: a{" "}
            <InlineCode>DashboardWidget</InlineCode>, a stat card or a chart, which already has its
            own card and title. Inside a dashboard, widgets the user cannot access are left out of
            both the grid and the customizer. Widgets added to the configuration later appear for
            people with saved layouts too, and removed ones drop out.
          </p>
        </Prose>
        <CodeBlock code={savingOnServer} label="Saving the layout" />
      </Section>
      <Section title="DashboardWidget props">
        <PropsTable
          caption="DashboardWidget props"
          rows={[
            {
              name: "title",
              type: "ReactNode",
              description: "The heading. It names the widget's region.",
            },
            {
              name: "description / actions / footer",
              type: "ReactNode",
              description: "A line under the title, buttons beside it and content below.",
            },
            {
              name: "status",
              type: '"ready" | "loading" | "error" | "empty"',
              default: '"ready"',
              description: "What to show instead of the content while it is not ready.",
            },
            {
              name: "error / onRetry",
              type: "ReactNode · () => void",
              description: "The error message, and a handler that adds a “Try again” button.",
            },
            { name: "empty", type: "ReactNode", description: "The message for the empty state." },
            {
              name: "headingLevel",
              type: "2–6",
              default: "2",
              description: "Keep the outline in order when widgets sit under other headings.",
            },
          ]}
        />
      </Section>
      <Section title="Widget configuration and layout">
        <PropsTable
          caption="WidgetConfig and useWidgetLayout"
          rows={[
            {
              name: "WidgetConfig",
              type: "{ id; title; description?; size?; defaultHidden?; permission?; roles?; feature? }",
              description:
                'size is "sm", "md", "lg" or "full": 1, 2, 3 or 4 of four columns on a wide grid. Defaults to "md".',
            },
            {
              name: "useWidgetLayout",
              type: "{ widgets; layout?; defaultLayout?; onLayoutChange?; storageKey? }",
              description:
                "Returns a controller with the ordered widgets, visibleWidgets, setVisible, move, reset and isDefault.",
            },
            {
              name: "WidgetGrid",
              type: "{ controller; renderWidget; empty? }",
              description:
                "One column when narrow, two at medium width, four when wide, measured on its own width.",
            },
            {
              name: "WidgetCustomizer",
              type: "{ controller; labels? }",
              description: "The Customize button and its panel.",
            },
            {
              name: "moveWidget / setWidgetVisible / reconcileWidgetLayout",
              type: "functions",
              description: "The same layout operations as pure functions, for servers and tests.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "Each widget is a region named by its heading; a loading widget sets aria-busy.",
          "Errors use role=“alert”, so a failed refresh is announced, and “Try again” is a real button.",
          "Reordering uses Move up and Move down buttons, not drag and drop, so it works with a keyboard, a switch or a screen reader. Each move is announced with the new position, and focus stays on the moved widget.",
          "Each switch in the customizer is named by its widget's title.",
          "Hidden widgets are removed from the page, not just made invisible.",
        ]}
      />
    </DocPage>
  );
}
