import { EmptyState, toast } from "@tibeb-ui/feedback";
import { Button } from "@tibeb-ui/ui";
import { FilePlus2, Inbox, SearchX } from "lucide-react";

export default function EmptyStateVariants() {
  return (
    <div className="grid w-full gap-6 md:grid-cols-2">
      <EmptyState
        variant="dashed"
        icon={<FilePlus2 />}
        title="No invoices yet"
        description="Create your first invoice, or import the ones you already sent."
        actions={
          <>
            <Button onClick={() => toast.info("Opens the invoice editor")}>New invoice</Button>
            <Button variant="outline" onClick={() => toast.info("Opens the import dialog")}>
              Import
            </Button>
          </>
        }
      />
      <EmptyState
        icon={<SearchX />}
        title="No customers match “Abebe”"
        description="Check the spelling, or search by phone number instead."
        actions={
          <Button variant="outline" onClick={() => toast.info("Search cleared")}>
            Clear search
          </Button>
        }
      />
      <EmptyState
        size="sm"
        level={3}
        icon={<Inbox />}
        title="You're all caught up"
        description="New notifications appear here."
        className="md:col-span-2"
      />
    </div>
  );
}
