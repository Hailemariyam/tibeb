import { Badge, ScrollArea, Separator } from "@tibeb-ui/ui";
import { useId } from "react";

const releases = [
  {
    version: "4.2",
    date: "16 Dec",
    note: "Receipts print the Ethiopian calendar date beside the Gregorian one.",
  },
  {
    version: "4.1",
    date: "2 Dec",
    note: "Split a bill between up to six people, with the change rounded to 50 cents.",
  },
  {
    version: "4.0",
    date: "18 Nov",
    note: "Offline mode: branches keep selling when the network drops and sync later.",
  },
  {
    version: "3.9",
    date: "4 Nov",
    note: "Daily sales summary by SMS at 8 PM, in English or Amharic.",
  },
  {
    version: "3.8",
    date: "21 Oct",
    note: "Prices show in ETB with thousands separators on every screen.",
  },
  { version: "3.7", date: "7 Oct", note: "Faster printing on 58 mm receipt printers." },
  { version: "3.6", date: "23 Sep", note: "Stock alerts when coffee beans drop below 5 kg." },
  { version: "3.5", date: "9 Sep", note: "Staff can clock in with a four-digit PIN." },
];

export default function ScrollAreaReleaseNotes() {
  const titleId = useId();
  return (
    <div className="w-full max-w-sm overflow-hidden rounded-xl border bg-surface text-surface-foreground shadow-xs">
      <div className="flex items-center justify-between gap-3 border-b px-4 py-3">
        <h3 id={titleId} className="text-sm font-semibold">
          Mesob POS release notes
        </h3>
        <Badge tone="success" size="sm">
          Up to date
        </Badge>
      </div>
      <ScrollArea aria-labelledby={titleId} className="h-72">
        <ol className="p-4 pe-5">
          {releases.map((release, index) => (
            <li key={release.version}>
              {index > 0 ? <Separator className="my-3" /> : null}
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-sm font-medium">Version {release.version}</span>
                <span className="text-xs text-muted-foreground">{release.date}</span>
              </div>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">{release.note}</p>
            </li>
          ))}
        </ol>
      </ScrollArea>
    </div>
  );
}
