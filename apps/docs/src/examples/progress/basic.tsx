import { Progress } from "@tibeb-ui/ui";
import { formatPercent } from "@tibeb-ui/utils";
import { FileArchive, FileSpreadsheet, FileText } from "lucide-react";

const uploads = [
  {
    name: "inventory-december.csv",
    icon: FileText,
    size: "2.4 MB",
    value: 100,
    tone: "success" as const,
    status: "Uploaded",
  },
  {
    name: "product-photos.zip",
    icon: FileArchive,
    size: "18.6 MB",
    value: 64,
    tone: "primary" as const,
  },
  {
    name: "price-list.xlsx",
    icon: FileSpreadsheet,
    size: "840 KB",
    value: 18,
    tone: "warning" as const,
    status: "Slow connection",
  },
];

export default function ProgressExample() {
  return (
    <ul
      aria-label="Uploads"
      className="grid w-full max-w-md divide-y rounded-lg border bg-surface shadow-xs"
    >
      {uploads.map(({ name, icon: Icon, size, value, tone, status }) => (
        <li key={name} className="flex items-center gap-3 p-4">
          <span className="grid size-9 shrink-0 place-items-center rounded-md bg-muted">
            <Icon aria-hidden="true" className="size-4" />
          </span>
          <div className="grid min-w-0 flex-1 gap-2">
            <div className="flex items-baseline justify-between gap-4 text-sm">
              <span id={`upload-${name}`} className="truncate font-medium">
                {name}
              </span>
              <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                {status ?? formatPercent(value / 100)} · {size}
              </span>
            </div>
            <Progress aria-labelledby={`upload-${name}`} value={value} tone={tone} size="sm" />
          </div>
        </li>
      ))}
    </ul>
  );
}
