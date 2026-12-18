import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@tibeb-ui/ui";
import { useState } from "react";

export default function DialogConfirm() {
  const [open, setOpen] = useState(false);
  const [archived, setArchived] = useState(false);

  return (
    <div className="grid justify-items-center gap-3">
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" disabled={archived}>
            Archive project
          </Button>
        </DialogTrigger>
        <DialogContent size="sm">
          <DialogHeader>
            <DialogTitle>Archive “Website redesign”?</DialogTitle>
            <DialogDescription>
              The project moves to Archived. Its 12 members keep read-only access, and you can
              restore it at any time.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button
              onClick={() => {
                setArchived(true);
                setOpen(false);
              }}
            >
              Archive
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <p role="status" className="text-sm text-muted-foreground">
        {archived ? "Project archived." : "Project is active."}
      </p>
    </div>
  );
}
