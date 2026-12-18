import { CodeBlock, InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function SoundPage() {
  return (
    <DocPage
      eyebrow="Foundations"
      title="Sound"
      description="Short, quiet interface sounds that match what just happened: a tap for a press, a rising tick for switching on, a chime for success, a low tone for errors. They are synthesized in the browser, so there is nothing to download."
    >
      <Section
        title="Setup"
        description="Sound is opt-in. Wrap the app in SoundProvider and add a SoundToggle so people can mute it; their choice is remembered. Without the provider every component is silent."
      >
        <CodeBlock
          label="App root"
          code={`import { SoundProvider } from "@tibeb-ui/sound";
import { SoundToggle } from "@tibeb-ui/ui";

<SoundProvider>
  <Header actions={<SoundToggle />} />
  <App />
</SoundProvider>`}
        />
      </Section>
      <Section
        title="Palette"
        description="Interaction sounds acknowledge an input; feedback sounds report an outcome. Outcomes are melodic: success rises through a major chord, errors fall a minor third."
      >
        <Example name="sound/palette" />
      </Section>
      <Section
        title="In components"
        description="TIBEB components play the right sound on their own. Try the switch, the buttons and cancelling the order."
      >
        <Example name="sound/in-context" />
        <PropsTable
          caption="Sounds played by components"
          rows={[
            {
              name: "Button, IconButton",
              type: "tap",
              description:
                "Not for buttons that open a menu or dialog, or submit buttons. Set sound to change or silence it.",
            },
            {
              name: "Switch, Checkbox",
              type: "toggleOn / toggleOff",
              description: "When the user changes it.",
            },
            {
              name: "RadioGroup, Select, Tabs, menus, Pagination, Command",
              type: "select",
              description: "When a choice is made.",
            },
            {
              name: "Dialog, Drawer, Popover, Command palette",
              type: "open / close",
              description: "Whether opened by a trigger, a shortcut or code.",
            },
            {
              name: "ConfirmDialog",
              type: "attention → destructive, success or error",
              description: "Opens, then the outcome.",
            },
            {
              name: "Toaster",
              type: "success / error / warning / notification",
              description: "Matches the toast tone. Loading toasts are silent until they resolve.",
            },
            {
              name: "Form",
              type: "error",
              description: "When submitting fails validation or onSubmit throws.",
            },
            {
              name: "MultiStepForm, Stepper",
              type: "step / error",
              description: "Moving between steps, or a step that is not valid yet.",
            },
          ]}
        />
      </Section>
      <Section
        title="Customizing"
        description="Set the volume, turn interaction sounds off while keeping feedback, or replace any sound with your own notes or an audio file URL."
      >
        <Example name="sound/custom" />
        <CodeBlock
          label="Custom sounds"
          code={`<SoundProvider
  volume={0.4}
  interactions={false}
  sounds={{
    success: "/sounds/brand-success.mp3",
    notification: [{ frequency: 880, duration: 0.3 }, { frequency: 1320, at: 0.12, duration: 0.4 }],
  }}
>`}
        />
        <PropsTable
          caption="SoundProvider props"
          rows={[
            {
              name: "defaultEnabled",
              type: "boolean",
              default: "true",
              description: "State before the user has chosen.",
            },
            {
              name: "enabled / onEnabledChange",
              type: "boolean / (enabled) => void",
              description: "Control the state, e.g. from account settings.",
            },
            { name: "volume", type: "number", default: "0.5", description: "Master volume, 0–1." },
            {
              name: "interactions",
              type: "boolean",
              default: "true",
              description: "Play taps, toggles and panel sounds. Feedback sounds always play.",
            },
            {
              name: "sounds",
              type: "Partial<Record<SoundName, SoundNote[] | string>>",
              description: "Replace sounds with notes or audio file URLs.",
            },
            {
              name: "storageKey",
              type: "string | null",
              default: '"tibeb-sound"',
              description: "Where the choice is saved. null to not save it.",
            },
          ]}
        />
        <PropsTable
          caption="useSound()"
          rows={[
            {
              name: "play",
              type: "(name: SoundName) => void",
              description: "Plays a sound if sound is on. Safe to call anywhere.",
            },
            {
              name: "preview",
              type: "(name: SoundName) => void",
              description: "Plays even when muted, for an explicit request.",
            },
            {
              name: "enabled / setEnabled",
              type: "boolean / (enabled) => void",
              description: "The user's preference.",
            },
            {
              name: "available",
              type: "boolean",
              description: "False outside a provider or without Web Audio.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "Sound is never the only cue: every sound accompanies a visible change and the same information for screen readers.",
          <>
            <InlineCode>SoundToggle</InlineCode> is a toggle button with{" "}
            <InlineCode>aria-pressed</InlineCode>, and the choice persists across visits and tabs.
          </>,
          "Sounds are under half a second and play only in response to something that happened, so they never autoplay or loop (WCAG 1.4.2).",
          "The palette avoids harsh timbres and sudden loud starts; every note fades in and out.",
          "Browsers only allow audio after a user gesture, so nothing plays when a page first loads.",
        ]}
      />
    </DocPage>
  );
}
