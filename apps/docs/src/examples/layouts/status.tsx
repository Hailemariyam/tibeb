import { StatusLayout } from "@tibeb-ui/layouts";
import { MaintenancePage } from "@tibeb-ui/pages";
import { Landmark } from "lucide-react";

// The work ends 47 minutes after the page loads.
const until = Date.now() + 47 * 60_000;

export default function StatusLayoutExample() {
  return (
    <StatusLayout
      landmark={false}
      className="min-h-[36rem] w-full rounded-lg border"
      brand={
        <span className="flex items-center gap-2 font-heading text-lg font-semibold">
          <Landmark aria-hidden="true" className="size-5 text-primary" />
          Abay Microfinance
        </span>
      }
      footer={<span>Mobile banking (*812#) keeps working during this upgrade.</span>}
    >
      <MaintenancePage until={until} />
    </StatusLayout>
  );
}
