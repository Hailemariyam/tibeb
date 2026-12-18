import { VirtualizedList, type VirtualizedListHandle } from "@tibeb-ui/data-display";
import { Badge, Button, Input, Label } from "@tibeb-ui/ui";
import { formatCurrency, formatDate } from "@tibeb-ui/utils";
import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { useRef, useState } from "react";

interface Transaction {
  id: string;
  party: string;
  channel: "Mobile" | "Branch" | "ATM" | "Transfer";
  amount: number;
  date: Date;
  note?: string;
}

const parties = [
  "Ethio Telecom airtime",
  "Abebe Kebede",
  "Hana Girma Bakery",
  "Addis Ababa Water",
  "Salary, Awash Textile",
  "Mekdes Alemu",
  "Shoa Supermarket",
  "Ethiopian Electric Utility",
];
const channels: Transaction["channel"][] = ["Mobile", "Branch", "ATM", "Transfer"];

// Ten thousand transactions, newest first. Every seventh has a note, so rows differ in height.
const transactions: Transaction[] = Array.from({ length: 10_000 }, (_, index) => {
  const incoming = index % 5 === 4;
  return {
    id: `TX-${String(10_000 - index).padStart(5, "0")}`,
    party: parties[(index * 7) % parties.length] ?? "Transfer",
    channel: channels[(index * 3) % channels.length] ?? "Mobile",
    amount: (incoming ? 1 : -1) * (150 + ((index * 7919) % 48_000)),
    // About 47 minutes apart, going back from the evening of 13 December 2026.
    date: new Date(Date.UTC(2026, 11, 13, 15, 30) - index * 47 * 60_000),
    note: index % 7 === 0 ? "Split with the family for the Genna holiday dinner." : undefined,
  };
});

export default function VirtualizedListTransactions() {
  const listRef = useRef<VirtualizedListHandle>(null);
  const [jump, setJump] = useState("");

  return (
    <div className="grid w-full gap-3">
      <form
        className="flex flex-wrap items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          const index = transactions.findIndex((t) => t.id === `TX-${jump.padStart(5, "0")}`);
          if (index >= 0) listRef.current?.scrollToIndex(index, { align: "start" });
        }}
      >
        <div className="grid gap-1.5">
          <Label htmlFor="jump-to">Go to transaction number</Label>
          <Input
            id="jump-to"
            inputMode="numeric"
            placeholder="e.g. 4210"
            className="w-40"
            value={jump}
            onChange={(event) => setJump(event.target.value.replace(/\D/g, ""))}
          />
        </div>
        <Button type="submit" variant="outline">
          Go
        </Button>
      </form>
      <VirtualizedList
        listRef={listRef}
        aria-label="Account transactions"
        items={transactions}
        getItemKey={(transaction) => transaction.id}
        estimateSize={64}
        height={420}
        itemClassName="border-b last:border-b-0"
        renderItem={(transaction) => {
          const incoming = transaction.amount > 0;
          const Icon = incoming ? ArrowDownLeft : ArrowUpRight;
          return (
            <div className="flex items-start gap-3 px-4 py-3">
              <span
                aria-hidden="true"
                className={
                  incoming
                    ? "grid size-8 shrink-0 place-items-center rounded-full bg-success-soft text-success-emphasis"
                    : "grid size-8 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground"
                }
              >
                <Icon className="size-4" />
              </span>
              <div className="grid min-w-0 flex-1 gap-0.5">
                <span className="truncate text-sm font-medium">{transaction.party}</span>
                <span className="text-xs text-muted-foreground">
                  {transaction.id} ·{" "}
                  {formatDate(transaction.date, { dateStyle: "medium", timeStyle: "short" })}
                </span>
                {transaction.note ? (
                  <span className="text-sm text-muted-foreground">{transaction.note}</span>
                ) : null}
              </div>
              <div className="grid justify-items-end gap-1">
                <span
                  className={
                    incoming
                      ? "text-sm font-medium tabular-nums text-success-emphasis"
                      : "text-sm font-medium tabular-nums"
                  }
                >
                  {incoming ? "+" : "−"}
                  {formatCurrency(Math.abs(transaction.amount), "ETB")}
                </span>
                <Badge appearance="outline">{transaction.channel}</Badge>
              </div>
            </div>
          );
        }}
      />
    </div>
  );
}
