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
  Input,
  Label,
} from "@tibeb-ui/ui";
import { useState, type FormEvent } from "react";

export default function DialogForm() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("Abyssinia Coffee Co.");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setName(String(data.get("name")));
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">Edit {name}</Button>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit} className="grid gap-5">
          <DialogHeader>
            <DialogTitle>Edit customer</DialogTitle>
            <DialogDescription>Changes apply to future invoices only.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            <Label htmlFor="customer-name" required>
              Business name
            </Label>
            <Input id="customer-name" name="name" defaultValue={name} required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="customer-email">Billing email</Label>
            <Input
              id="customer-email"
              name="email"
              type="email"
              defaultValue="accounts@abyssinia.coffee"
            />
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button type="submit">Save changes</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
