import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function KbdPage() {
  return (
    <DocPage
      eyebrow="Data display"
      title="Kbd"
      description="Keycaps for keyboard shortcuts, with a KbdShortcut that draws ⌘ or Ctrl for the reader's platform."
    >
      <ImportSection code={`import { Kbd, KbdGroup, KbdShortcut } from "@tibeb-ui/ui";`} />
      <Section
        title="Shortcut list"
        description={
          <>
            <InlineCode>Kbd</InlineCode> is one key; <InlineCode>KbdGroup</InlineCode> keeps a
            combination or a sequence together. <InlineCode>KbdShortcut</InlineCode> takes a
            shortcut string and draws one keycap per key.
          </>
        }
      >
        <Example name="kbd/shortcuts" />
      </Section>
      <Section
        title="Platform-aware shortcuts"
        description={
          <>
            KbdShortcut reads the same strings as <InlineCode>useKeyboardShortcut</InlineCode> from
            @tibeb-ui/hooks, so one constant drives the handler and the hint. “mod” is ⌘ on Apple
            platforms and Ctrl elsewhere. Pass <InlineCode>platform</InlineCode> to force one form.
            Try it: focus the page and press the shortcut to send.
          </>
        }
      >
        <Example name="kbd/platform" />
      </Section>
      <Section
        title="In tooltips and buttons"
        description={
          <>
            Keycaps switch to a light tint on the dark tooltip and to an outline on filled buttons.
            In a button, hide the hint with <InlineCode>aria-hidden</InlineCode> and put{" "}
            <InlineCode>aria-keyshortcuts</InlineCode> on the button, so its name stays short.
          </>
        }
      >
        <Example name="kbd/tooltip-button" />
      </Section>
      <Section
        title="In an input"
        description="A hint at the end of a search field tells people which key jumps to it. Plain keys such as / do not fire while typing in another field."
      >
        <Example name="kbd/input-hint" />
      </Section>
      <Section title="Props" description="Kbd and KbdGroup accept every attribute of <kbd>.">
        <PropsTable
          caption="KbdShortcut props"
          rows={[
            {
              name: "shortcut",
              type: "string",
              description:
                "Keys joined with +, as in useKeyboardShortcut: “mod+k”, “mod+shift+p”, “alt+n”, “escape”. Required.",
            },
            {
              name: "platform",
              type: '"apple" | "other"',
              default: "detected",
              description:
                "Draw ⌘ ⇧ ⌥ ⌃ symbols or Ctrl, Shift, Alt words. Detected after mount; the server and first render use “other”.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "Renders native kbd elements, which screen readers read as text.",
          "KbdShortcut hides the symbols from screen readers and spells the keys out, so “⌘ K” is read as “Command K” and “Ctrl K” as “Control K”.",
          "The first render uses the non-Apple form so server-rendered markup matches during hydration; Apple symbols appear right after mount.",
          "A keycap only describes a shortcut. Register the shortcut itself with useKeyboardShortcut and announce it on the control with aria-keyshortcuts.",
        ]}
      />
    </DocPage>
  );
}
