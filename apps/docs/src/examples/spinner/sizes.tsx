import { Spinner } from "@tibeb-ui/ui";

export default function SpinnerSizes() {
  return (
    <>
      <Spinner size="xs" />
      <Spinner size="sm" />
      <Spinner size="md" />
      <Spinner size="lg" />
      <Spinner size="xl" className="text-primary" />
    </>
  );
}
