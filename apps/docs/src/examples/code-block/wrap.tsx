import { CodeBlock } from "@tibeb-ui/data-display";
import { Label, Switch } from "@tibeb-ui/ui";
import { useId, useState } from "react";

const log = Array.from({ length: 24 }, (_, index) => {
  const bag = String(index + 1).padStart(3, "0");
  const weight = (59.4 + ((index * 7) % 9) / 10).toFixed(1);
  return `2026-12-21T08:${String(index * 2).padStart(2, "0")}:00Z  scale=hawassa-02  lot=SID-G1-0412  bag=${bag}  weight=${weight}kg  moisture=10.${index % 9}%  status=accepted  inspector="Tigist A."`;
}).join("\n");

export default function CodeBlockWrap() {
  const id = useId();
  const [wrap, setWrap] = useState(false);

  return (
    <div className="grid w-full max-w-2xl gap-4">
      <div className="flex items-center gap-2">
        <Switch id={id} checked={wrap} onCheckedChange={setWrap} />
        <Label htmlFor={id}>Wrap long lines</Label>
      </div>
      <CodeBlock
        filename="weighbridge.log"
        language="text"
        code={log}
        wrap={wrap}
        maxHeight={260}
        showLineNumbers
      />
    </div>
  );
}
