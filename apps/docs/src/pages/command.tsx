import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function CommandPage() {
  return (
    <DocPage
      eyebrow="Overlays"
      title="Command palette"
      description="Search and run commands from the keyboard. Results are fuzzy-matched as you type and ranked best first. This site's search (⌘K / Ctrl+K) is built with it."
    >
      <ImportSection
        code={`import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@tibeb-ui/overlays";`}
      />
      <Section
        title="Palette"
        description="CommandDialog opens with a keyboard shortcut and puts focus in the search field. Keywords match synonyms and other languages: try “ደንበኞች”. A footer can remind people of the keys."
      >
        <Example name="command/palette" />
      </Section>
      <Section
        title="Inline"
        description="Command also works without a dialog, as a searchable list in a page or popover. Pass value when the item holds more than its name, and keywords for anything else people might type."
      >
        <Example name="command/inline" />
      </Section>
      <Section title="Props" description="The parts also accept the cmdk props.">
        <PropsTable
          caption="Command props"
          rows={[
            {
              name: "label",
              type: "string",
              default: '"Search"',
              description: "Accessible name of the search field.",
            },
            {
              name: "value / onValueChange",
              type: "string / (value: string) => void",
              description: "The highlighted item, controlled.",
            },
            {
              name: "shouldFilter",
              type: "boolean",
              default: "true",
              description:
                "Set to false when you filter yourself, for example with server results.",
            },
            {
              name: "filter",
              type: "(value: string, search: string, keywords?: string[]) => number",
              description:
                "Your own ranking: return 0 to hide an item, up to 1 for the best match.",
            },
            {
              name: "loop",
              type: "boolean",
              default: "false",
              description: "Wrap from the last item to the first. CommandDialog turns it on.",
            },
          ]}
        />
        <PropsTable
          caption="CommandDialog props"
          rows={[
            {
              name: "shortcut",
              type: "string",
              description:
                "Toggles the palette, e.g. “mod+k” (⌘ on Apple devices, Ctrl elsewhere).",
            },
            {
              name: "title",
              type: "string",
              default: '"Command palette"',
              description: "Accessible name of the dialog.",
            },
            {
              name: "description",
              type: "string",
              default: '"Search for a page or action"',
              description: "Accessible description of the dialog.",
            },
            {
              name: "label",
              type: "string",
              default: '"Search"',
              description: "Accessible name of the search field.",
            },
            {
              name: "onCloseAutoFocus",
              type: "(event: Event) => void",
              description:
                "Call event.preventDefault() to place focus yourself after a command navigates.",
            },
            {
              name: "open / defaultOpen / onOpenChange",
              type: "boolean / boolean / (open) => void",
              description: "Control the open state.",
            },
          ]}
        />
        <PropsTable
          caption="CommandItem props"
          rows={[
            {
              name: "onSelect",
              type: "(value: string) => void",
              description: "Runs on click and on Enter.",
            },
            {
              name: "value",
              type: "string",
              description: "Matched and passed to onSelect. Defaults to the text content.",
            },
            {
              name: "keywords",
              type: "string[]",
              description: "Extra terms that match this item.",
            },
            {
              name: "disabled",
              type: "boolean",
              description: "Shown but skipped by the keyboard and not selectable.",
            },
            {
              name: "sound",
              type: "SoundName | false",
              default: '"select"',
              description: "Played when the item runs, inside a SoundProvider.",
            },
          ]}
        />
        <PropsTable
          caption="Other parts"
          rows={[
            {
              name: "CommandGroup",
              type: "heading?: ReactNode",
              description: "Groups items under a heading. Hidden when none of its items match.",
            },
            {
              name: "CommandEmpty",
              type: "children",
              description: "Shown when nothing matches. Suggest what to try instead.",
            },
            {
              name: "CommandSeparator",
              type: "alwaysRender?: boolean",
              description:
                "A line between groups, hidden while searching unless alwaysRender is set.",
            },
            {
              name: "CommandShortcut",
              type: "span",
              description:
                "A shortcut hint at the end of an item. Add aria-hidden when it repeats.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          <>
            The input is a <InlineCode>combobox</InlineCode> controlling a{" "}
            <InlineCode>listbox</InlineCode>; the highlighted item is announced via{" "}
            <InlineCode>aria-activedescendant</InlineCode> while focus stays in the input.
          </>,
          "Arrow keys move, Home and End jump, Enter runs. The list wraps in the dialog.",
          "Focus returns to where it was when the palette closes, even when it was opened by a shortcut.",
          <>
            Hide decorative shortcut hints with <InlineCode>aria-hidden</InlineCode>, and set{" "}
            <InlineCode>aria-keyshortcuts</InlineCode> on the button that opens the palette.
          </>,
        ]}
      />
    </DocPage>
  );
}
