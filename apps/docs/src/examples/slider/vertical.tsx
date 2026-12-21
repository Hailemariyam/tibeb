import { Slider } from "@tibeb-ui/ui";
import { useState } from "react";

const channels = [
  { id: "taps", label: "Key taps", start: 30 },
  { id: "alerts", label: "Alerts", start: 70 },
  { id: "payments", label: "Payments", start: 85 },
];

export default function SliderVertical() {
  const [levels, setLevels] = useState(channels.map((channel) => channel.start));

  return (
    <fieldset className="min-w-0">
      <legend className="mb-4 font-medium">Till sounds</legend>
      <div className="flex items-end gap-8">
        {channels.map((channel, index) => (
          <div key={channel.id} className="grid justify-items-center gap-3">
            <output className="text-sm text-muted-foreground tabular-nums">{levels[index]}%</output>
            <Slider
              orientation="vertical"
              aria-label={channel.label}
              value={[levels[index] ?? 0]}
              onValueChange={([next = 0]) =>
                setLevels((current) => current.map((level, at) => (at === index ? next : level)))
              }
              getValueText={(value) => `${value}%`}
            />
            <span aria-hidden="true" className="text-sm font-medium">
              {channel.label}
            </span>
          </div>
        ))}
        <div className="grid justify-items-center gap-3">
          <output className="text-sm text-muted-foreground tabular-nums">50%</output>
          <Slider
            orientation="vertical"
            aria-label="Music, set by your admin"
            defaultValue={[50]}
            disabled
          />
          <span aria-hidden="true" className="text-sm font-medium text-muted-foreground">
            Music
          </span>
        </div>
      </div>
    </fieldset>
  );
}
