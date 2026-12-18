import { Progress } from "@tibeb-ui/ui";

export default function ProgressIndeterminate() {
  return (
    <div className="grid w-full max-w-md gap-2">
      <p id="report-progress" className="text-sm font-medium">
        Generating the annual sales report…
      </p>
      <Progress aria-labelledby="report-progress" size="sm" />
    </div>
  );
}
