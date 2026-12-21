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

const clauses = [
  {
    title: "1. Settlement",
    text: "Card and mobile money payments settle to your registered bank account on the next business day. Payments taken after 17:00 EAT count towards the following day.",
  },
  {
    title: "2. Fees",
    text: "Each successful payment costs 1.5% plus ETB 2.00. Refunds return the percentage fee but not the fixed fee. Fees are deducted before settlement.",
  },
  {
    title: "3. Refunds and disputes",
    text: "You can refund a payment in full or in part for 120 days. When a customer disputes a payment, the amount is held until the dispute is resolved, usually within 30 days.",
  },
  {
    title: "4. Records",
    text: "Keep receipts and delivery records for five years. We may ask for them to resolve a dispute or to meet the requirements of the National Bank of Ethiopia.",
  },
  {
    title: "5. Ending the agreement",
    text: "Either side may end this agreement with 30 days' written notice. Payments already taken settle as usual, and disputes opened before the end date are still handled.",
  },
];

export default function DialogScrollable() {
  const [accepted, setAccepted] = useState(false);

  return (
    <div className="grid justify-items-center gap-3">
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="outline">Read the agreement</Button>
        </DialogTrigger>
        <DialogContent className="max-h-[min(34rem,calc(100dvh-2rem))] grid-rows-[auto_minmax(0,1fr)_auto]">
          <DialogHeader>
            <DialogTitle>Merchant agreement</DialogTitle>
            <DialogDescription>Version 4.2, effective 1 Meskerem 2019 E.C.</DialogDescription>
          </DialogHeader>
          {/* Only the body scrolls. tabIndex lets keyboard users scroll it with the arrow keys. */}
          <div
            role="region"
            aria-label="Agreement text"
            // eslint-disable-next-line jsx-a11y-x/no-noninteractive-tabindex -- focusable scroll region
            tabIndex={0}
            className="-mx-6 grid gap-4 overflow-y-auto border-y px-6 py-4 text-sm leading-6 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring"
          >
            {clauses.map((clause) => (
              <section key={clause.title} className="grid gap-1">
                <h3 className="font-medium">{clause.title}</h3>
                <p className="text-muted-foreground">{clause.text}</p>
              </section>
            ))}
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Not now</Button>
            </DialogClose>
            <DialogClose asChild>
              <Button onClick={() => setAccepted(true)}>Accept</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <p role="status" className="text-sm text-muted-foreground">
        {accepted ? "Agreement accepted." : "Not accepted yet."}
      </p>
    </div>
  );
}
