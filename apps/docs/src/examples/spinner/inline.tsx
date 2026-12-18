import { Spinner } from "@tibeb-ui/ui";

export default function SpinnerInline() {
  return (
    <p className="flex items-center gap-2 text-sm text-muted-foreground">
      <Spinner size="sm" label="Loading orders" />
      <span aria-hidden="true">Loading orders…</span>
    </p>
  );
}
