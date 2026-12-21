import { EmptyState, toast } from "@tibeb-ui/feedback";
import { Button, Link } from "@tibeb-ui/ui";
import { PackagePlus, Upload } from "lucide-react";

export default function EmptyStateFirstRun() {
  return (
    <EmptyState
      variant="dashed"
      className="max-w-2xl"
      icon={<PackagePlus />}
      title="No shipments yet"
      description={
        <>
          Book a pickup from any of your three warehouses, or import the shipments you already track
          in a spreadsheet. <Link href="#/components/empty-state">How shipping works</Link>
        </>
      }
      actions={
        <>
          <Button onClick={() => toast.info("Opens the booking form")}>Book a pickup</Button>
          <Button
            variant="outline"
            startIcon={<Upload />}
            onClick={() => toast.info("Opens the CSV import")}
          >
            Import CSV
          </Button>
        </>
      }
    />
  );
}
