import { Separator, ToggleGroup, ToggleGroupItem } from "@tibeb-ui/ui";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Italic,
  Underline,
} from "lucide-react";
import { useState } from "react";

const alignments = [
  { value: "start", label: "Align start", icon: AlignLeft, style: "text-start" },
  { value: "center", label: "Align center", icon: AlignCenter, style: "text-center" },
  { value: "end", label: "Align end", icon: AlignRight, style: "text-end" },
  { value: "justify", label: "Justify", icon: AlignJustify, style: "text-justify" },
];

const marks = [
  { value: "bold", label: "Bold", icon: Bold, style: "font-semibold" },
  { value: "italic", label: "Italic", icon: Italic, style: "italic" },
  { value: "underline", label: "Underline", icon: Underline, style: "underline" },
];

export default function ToggleGroupEditor() {
  const [align, setAlign] = useState("start");
  const [formats, setFormats] = useState(["bold"]);
  const styles = [
    alignments.find((option) => option.value === align)?.style,
    ...marks.filter((mark) => formats.includes(mark.value)).map((mark) => mark.style),
  ].join(" ");

  return (
    <div className="w-full max-w-lg overflow-hidden rounded-xl border bg-surface shadow-xs">
      <div className="flex flex-wrap items-center gap-2 border-b bg-muted/40 p-1.5">
        <ToggleGroup
          type="single"
          size="sm"
          aria-label="Text alignment"
          value={align}
          // A paragraph always has an alignment, so ignore the empty value from a second press.
          onValueChange={(next) => next && setAlign(next)}
        >
          {alignments.map(({ value, label, icon: Icon }) => (
            <ToggleGroupItem key={value} value={value} aria-label={label}>
              <Icon aria-hidden="true" />
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <Separator orientation="vertical" className="my-1" />
        <ToggleGroup
          type="multiple"
          size="sm"
          aria-label="Formatting"
          value={formats}
          onValueChange={setFormats}
        >
          {marks.map(({ value, label, icon: Icon }) => (
            <ToggleGroupItem key={value} value={value} aria-label={label}>
              <Icon aria-hidden="true" />
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      <p className={`p-4 text-sm leading-6 ${styles}`}>
        Our Yirgacheffe lot arrives in Addis Ababa on Friday. Expect bright citrus, jasmine and a
        clean, tea-like finish.
      </p>
    </div>
  );
}
