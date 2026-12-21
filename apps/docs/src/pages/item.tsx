import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function ItemPage() {
  return (
    <DocPage
      eyebrow="Data display"
      title="Item"
      description="A flexible row for lists of things: settings, people, files, notifications. Media, a title and description, and actions, in one consistent layout."
    >
      <ImportSection
        code={`import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "@tibeb-ui/ui";`}
      />
      <Section
        title="Settings list"
        description="Rows that open a page are links with a chevron; a row with a switch stays a plain item, because a control cannot sit inside a link. ItemGroup makes the rows a list."
      >
        <Example name="item/settings" />
      </Section>
      <Section
        title="People"
        description="An Avatar as the media, an email clamped to one line, and actions at the end. Name icon-only actions after the person they act on."
      >
        <Example name="item/people" />
      </Section>
      <Section
        title="Variants and sizes"
        description="default is borderless for rows inside a card or menu, outline stands alone, and muted sits on a soft fill. sm tightens the padding and gap."
      >
        <Example name="item/variants" />
      </Section>
      <Section
        title="Linked items"
        description="With asChild, an anchor becomes the item: the whole row is one link, with a hover fill and a focus ring. A button works the same way."
      >
        <Example name="item/link" />
      </Section>
      <Section
        title="Files and downloads"
        description='variant="image" crops a thumbnail to a rounded square. ItemFooter adds a full-width line below, here for who changed the file.'
      >
        <Example name="item/files" />
      </Section>
      <Section title="Props" description="Every part also accepts the attributes of its element.">
        <PropsTable
          caption="Item props"
          rows={[
            {
              name: "variant",
              type: '"default" | "outline" | "muted"',
              default: '"default"',
              description: "Borderless, bordered, or on a muted fill.",
            },
            {
              name: "size",
              type: '"default" | "sm"',
              default: '"default"',
              description: "Padding and gap between the parts.",
            },
            {
              name: "asChild",
              type: "boolean",
              default: "false",
              description:
                "Render the only child (an a or a button) as the item, with hover and focus styles.",
            },
          ]}
        />
        <PropsTable
          caption="ItemMedia props"
          rows={[
            {
              name: "variant",
              type: '"default" | "icon" | "image"',
              default: '"default"',
              description:
                "As is (an Avatar), an icon on a bordered tile, or an image cropped to a rounded square.",
            },
          ]}
        />
        <PropsTable
          caption="Other parts"
          rows={[
            {
              name: "ItemContent",
              type: "div",
              description: "Stacks the title and description and takes the free width.",
            },
            {
              name: "ItemTitle / ItemDescription",
              type: "div · p",
              description: "The name in medium weight; muted text clamped to two lines.",
            },
            {
              name: "ItemActions",
              type: "div",
              description: "Buttons, a switch or a chevron at the end of the row.",
            },
            {
              name: "ItemHeader / ItemFooter",
              type: "div",
              description: "Full-width lines above or below the main row.",
            },
            {
              name: "ItemGroup / ItemSeparator",
              type: "div",
              description:
                'A list (role="list") whose items become list items; a decorative line between them.',
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          'ItemGroup is a list, and each Item in it a list item, so screen readers announce "list, 4 items". A linked item keeps its link role, and a wrapper becomes the list item.',
          "A linked item reads its whole content as the link name. Keep it short: a title, one line of description and a value.",
          "Do not put buttons or switches inside a linked item. Use a plain item with the control in ItemActions, and name the control with the title (aria-labelledby).",
          "Mark decorative icons and chevrons aria-hidden. Chevrons that point forward flip in right-to-left layouts.",
          "Linked items show a focus ring in the theme's ring color and keep their hover fill subtle, so the text contrast stays the same.",
        ]}
      />
    </DocPage>
  );
}
