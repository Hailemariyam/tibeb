import { useSound, type SoundName } from "@tibeb-ui/sound";
import { Button } from "@tibeb-ui/ui";
import { Play } from "lucide-react";

const groups: { title: string; sounds: { name: SoundName; use: string }[] }[] = [
  {
    title: "Interaction",
    sounds: [
      { name: "tap", use: "Button press" },
      { name: "toggleOn", use: "Switch or checkbox on" },
      { name: "toggleOff", use: "Switch or checkbox off" },
      { name: "select", use: "Radio, select, tab, menu item, page" },
      { name: "open", use: "Dialog, drawer or popover opens" },
      { name: "close", use: "Overlay closes, alert dismissed" },
      { name: "step", use: "Moving between form steps" },
    ],
  },
  {
    title: "Feedback",
    sounds: [
      { name: "success", use: "Success toast, confirmed action" },
      { name: "notification", use: "Info and neutral toasts" },
      { name: "warning", use: "Warning toast" },
      { name: "error", use: "Error toast, failed submit or action" },
      { name: "attention", use: "Confirmation dialog opens" },
      { name: "destructive", use: "Destructive action confirmed" },
    ],
  },
];

export default function SoundPalette() {
  const { preview, enabled, available } = useSound();

  return (
    <div className="grid w-full gap-6">
      {!available ? (
        <p className="text-sm text-muted-foreground">This browser cannot play Web Audio.</p>
      ) : !enabled ? (
        <p className="text-sm text-muted-foreground">
          Sound effects are off, so components are silent. These previews still play.
        </p>
      ) : null}
      {groups.map((group) => (
        <section key={group.title} aria-labelledby={`sound-${group.title}`} className="grid gap-3">
          <h3 id={`sound-${group.title}`} className="text-sm font-semibold text-muted-foreground">
            {group.title}
          </h3>
          <ul className="grid gap-2 sm:grid-cols-2">
            {group.sounds.map(({ name, use }) => (
              <li
                key={name}
                className="flex items-center gap-3 rounded-lg border bg-surface p-2 pe-3 shadow-xs"
              >
                <Button
                  variant="secondary"
                  size="sm"
                  sound={false}
                  startIcon={<Play />}
                  onClick={() => preview(name)}
                  className="w-36 shrink-0 justify-start font-mono"
                >
                  {name}
                </Button>
                <span className="min-w-0 text-sm text-muted-foreground">{use}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
