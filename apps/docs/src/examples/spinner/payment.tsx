import { Spinner } from "@tibeb-ui/ui";
import { CircleCheck } from "lucide-react";

const transfers = [
  { to: "Abay Textiles", amount: "ETB 112,900.00", done: true },
  { to: "Tana Logistics", amount: "ETB 23,475.00", done: true },
  { to: "Selam Coffee Export", amount: "ETB 48,250.00", done: false },
];

export default function SpinnerPayment() {
  return (
    <ul
      aria-label="Payout batch"
      className="grid w-full max-w-md divide-y rounded-lg border bg-surface shadow-xs"
    >
      {transfers.map((transfer) => (
        <li key={transfer.to} className="flex items-center gap-3 px-4 py-3 text-sm">
          {transfer.done ? (
            <CircleCheck aria-hidden="true" className="size-4 shrink-0 text-success-emphasis" />
          ) : (
            // The row's text already says what is happening, so the spinner is decorative.
            <Spinner decorative size="sm" className="text-muted-foreground" />
          )}
          <span className="grid min-w-0 flex-1">
            <span className="truncate font-medium">{transfer.to}</span>
            <span className="text-xs text-muted-foreground">
              {transfer.done ? "Sent" : "Sending through the bank…"}
            </span>
          </span>
          <span className="tabular-nums">{transfer.amount}</span>
        </li>
      ))}
    </ul>
  );
}
