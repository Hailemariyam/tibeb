import { Badge } from "@tibeb-ui/ui";

const appearances = ["solid", "soft", "outline"] as const;

export default function BadgeAppearances() {
  return (
    <div className="grid gap-3">
      {appearances.map((appearance) => (
        <div key={appearance} className="flex flex-wrap items-center gap-2">
          <span className="w-16 text-sm text-muted-foreground">{appearance}</span>
          <Badge appearance={appearance} tone="primary">
            Primary
          </Badge>
          <Badge appearance={appearance} tone="success">
            Delivered
          </Badge>
          <Badge appearance={appearance} tone="warning">
            In transit
          </Badge>
          <Badge appearance={appearance} tone="destructive">
            Returned
          </Badge>
        </div>
      ))}
    </div>
  );
}
