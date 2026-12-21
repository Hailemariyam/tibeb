import {
  Avatar,
  AvatarFallback,
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Field,
  FieldDescription,
  FieldLabel,
  getInitials,
  Input,
  NativeSelect,
  NativeSelectOption,
} from "@tibeb-ui/ui";
import { Pencil } from "lucide-react";
import { useState, type FormEvent } from "react";

export default function DialogForm() {
  const [open, setOpen] = useState(false);
  const [customer, setCustomer] = useState({
    name: "Abyssinia Coffee Co.",
    email: "accounts@abyssinia-coffee.example",
    terms: "30",
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setCustomer({
      name: String(data.get("name")),
      email: String(data.get("email")),
      terms: String(data.get("terms")),
    });
    setOpen(false);
  }

  return (
    <div className="flex w-full max-w-md items-center gap-3 rounded-lg border bg-surface p-4 shadow-xs">
      <Avatar>
        <AvatarFallback>{getInitials(customer.name)}</AvatarFallback>
      </Avatar>
      <div className="grid min-w-0 flex-1 text-sm">
        <span className="truncate font-medium">{customer.name}</span>
        <span className="truncate text-muted-foreground">
          {customer.email} · Net {customer.terms}
        </span>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" startIcon={<Pencil />}>
            Edit<span className="sr-only"> {customer.name}</span>
          </Button>
        </DialogTrigger>
        <DialogContent>
          <form onSubmit={handleSubmit} className="grid gap-6">
            <DialogHeader>
              <DialogTitle>Edit customer</DialogTitle>
              <DialogDescription>
                Changes apply to new invoices. Invoices already sent keep their details.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field required className="sm:col-span-2">
                <FieldLabel>Business name</FieldLabel>
                <Input name="name" defaultValue={customer.name} autoComplete="organization" />
              </Field>
              <Field>
                <FieldLabel>Billing email</FieldLabel>
                <Input name="email" type="email" defaultValue={customer.email} />
              </Field>
              <Field>
                <FieldLabel>Payment terms</FieldLabel>
                <NativeSelect name="terms" defaultValue={customer.terms}>
                  <NativeSelectOption value="7">Net 7</NativeSelectOption>
                  <NativeSelectOption value="15">Net 15</NativeSelectOption>
                  <NativeSelectOption value="30">Net 30</NativeSelectOption>
                </NativeSelect>
              </Field>
              <Field className="sm:col-span-2">
                <FieldLabel>TIN</FieldLabel>
                <Input name="tin" inputMode="numeric" defaultValue="0045218937" />
                <FieldDescription>Printed on every invoice for VAT.</FieldDescription>
              </Field>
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
    </div>
  );
}
