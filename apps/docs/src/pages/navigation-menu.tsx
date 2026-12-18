import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function NavigationMenuPage() {
  return (
    <DocPage
      eyebrow="Navigation"
      title="Navigation menu"
      description="Site navigation with panels of links: a row of links and triggers, where each trigger opens a panel that can hold a whole grid of destinations."
    >
      <ImportSection
        code={`import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@tibeb-ui/navigation";`}
      />
      <Section
        title="Mega menu"
        description="Panels open in one shared box under the list that resizes between them. Give links an icon and a line of description; mark the current page with active."
      >
        <Example name="navigation-menu/bank" />
      </Section>
      <Section
        title="Without the shared box"
        description="viewport={false} opens each panel under its own trigger, which suits short lists. Style top-level links with navigationMenuTriggerStyle so the row lines up."
      >
        <Example name="navigation-menu/compact" />
      </Section>
      <Section title="Parts">
        <PropsTable
          caption="NavigationMenu parts"
          rows={[
            {
              name: "NavigationMenu",
              type: "Radix Root + viewport",
              description:
                "A <nav>. Give it an aria-label that tells it apart from other navigation. viewport (default true) opens panels in one shared box.",
            },
            {
              name: "NavigationMenuList / Item",
              type: "<ul> / <li>",
              description: "The row of top-level entries.",
            },
            {
              name: "NavigationMenuTrigger",
              type: "<button>",
              description: "Opens its item's panel on hover, click, Enter or Space.",
            },
            {
              name: "NavigationMenuContent",
              type: "<div>",
              description: "The panel. Lay out links in it with a grid; set its width.",
            },
            {
              name: "NavigationMenuLink",
              type: "<a> | asChild",
              description:
                'A link. active sets aria-current="page". asChild renders your router\'s link.',
            },
            {
              name: "NavigationMenuIndicator",
              type: "<div>",
              description: "An arrow under the open trigger. Place it inside the list.",
            },
            {
              name: "navigationMenuTriggerStyle()",
              type: "string",
              description: "The trigger look, for top-level links.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          <>
            It renders a <InlineCode>&lt;nav&gt;</InlineCode> landmark. With more than one on a
            page, name each one differently: “Main”, “Products”, “Footer”.
          </>,
          "Triggers are buttons with aria-expanded. Tab moves from an open trigger into its panel, Escape closes the panel and returns to the trigger, and the arrow keys move along the top row.",
          "Panels opened by hover close shortly after the pointer leaves, so a slightly imprecise pointer does not lose the panel.",
          "Mark the current page with active; it is read as “current page”.",
        ]}
      />
    </DocPage>
  );
}
