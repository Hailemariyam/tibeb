import { Separator } from "@tibeb-ui/ui";

export default function SeparatorExample() {
  return (
    <div className="w-full max-w-sm rounded-xl border bg-surface p-5">
      <p className="font-medium">Abyssinia Coffee Co.</p>
      <p className="text-sm text-muted-foreground">Wholesale buyer since 2021</p>
      <Separator className="my-4" />
      <div className="flex h-5 items-center gap-4 text-sm">
        <a href="#orders" className="underline-offset-4 hover:underline">
          Orders
        </a>
        <Separator orientation="vertical" />
        <a href="#invoices" className="underline-offset-4 hover:underline">
          Invoices
        </a>
        <Separator orientation="vertical" />
        <a href="#contacts" className="underline-offset-4 hover:underline">
          Contacts
        </a>
      </div>
    </div>
  );
}
