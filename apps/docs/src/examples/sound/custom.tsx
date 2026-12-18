import { SoundProvider, type SoundSet } from "@tibeb-ui/sound";
import { Button, Field, FieldLabel, Slider, Switch } from "@tibeb-ui/ui";
import { useState } from "react";

// A brand chime: a rising pentatonic phrase on a warm triangle wave.
const brandSounds: SoundSet = {
  success: [
    { frequency: 587.33, duration: 0.14, gain: 0.12, type: "triangle" },
    { frequency: 659.25, at: 0.09, duration: 0.14, gain: 0.12, type: "triangle" },
    { frequency: 880, at: 0.18, duration: 0.14, gain: 0.12, type: "triangle" },
    { frequency: 1174.66, at: 0.27, duration: 0.45, gain: 0.12, type: "triangle" },
  ],
};

export default function SoundCustom() {
  const [volume, setVolume] = useState(0.5);
  const [interactions, setInteractions] = useState(true);

  return (
    <div className="grid w-full max-w-sm gap-5">
      <Field>
        <FieldLabel>Volume</FieldLabel>
        <Slider
          value={[volume * 100]}
          onValueChange={([value]) => setVolume((value ?? 50) / 100)}
          max={100}
          step={5}
        />
      </Field>
      <Field orientation="horizontal">
        <Switch checked={interactions} onCheckedChange={setInteractions} />
        <FieldLabel>Interaction sounds (taps, toggles)</FieldLabel>
      </Field>
      <SoundProvider
        storageKey="tibeb-docs-sound"
        volume={volume}
        interactions={interactions}
        sounds={brandSounds}
      >
        <div className="flex flex-wrap gap-2">
          <Button variant="outline">Tap</Button>
          <Button sound="success">Brand success chime</Button>
        </div>
      </SoundProvider>
    </div>
  );
}
