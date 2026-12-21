import { Spinner } from "@tibeb-ui/ui";

export default function SpinnerSizes() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <Spinner size="xs" />
      <Spinner size="sm" />
      <Spinner size="md" />
      <Spinner size="lg" />
      <Spinner size="xl" />
      {/* It draws in the current text color. */}
      <Spinner size="xl" className="text-primary-emphasis" />
      <Spinner size="xl" className="text-success-emphasis" />
      <Spinner size="xl" className="text-muted-foreground" />
    </div>
  );
}
