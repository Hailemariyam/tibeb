import { Progress } from "@tibeb-ui/ui";
import { formatPercent } from "@tibeb-ui/utils";

const uploads = [
  { name: "inventory-december.csv", value: 100, tone: "success" as const, status: "Complete" },
  { name: "product-photos.zip", value: 64, tone: "primary" as const },
  { name: "price-list.xlsx", value: 18, tone: "warning" as const, status: "Slow connection" },
];

export default function ProgressExample() {
  return (
    <ul className="grid w-full max-w-md gap-5">
      {uploads.map((upload) => (
        <li key={upload.name} className="grid gap-2">
          <div className="flex justify-between gap-4 text-sm">
            <span id={`upload-${upload.name}`} className="truncate font-medium">
              {upload.name}
            </span>
            <span className="shrink-0 text-muted-foreground tabular-nums">
              {upload.status ?? formatPercent(upload.value / 100)}
            </span>
          </div>
          <Progress
            aria-labelledby={`upload-${upload.name}`}
            value={upload.value}
            tone={upload.tone}
          />
        </li>
      ))}
    </ul>
  );
}
