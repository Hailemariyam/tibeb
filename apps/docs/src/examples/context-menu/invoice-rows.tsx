import { useSound } from "@tibeb-ui/sound";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@tibeb-ui/overlays";
import {
  Badge,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  IconButton,
} from "@tibeb-ui/ui";
import { formatCurrency } from "@tibeb-ui/utils";
import { Copy, ExternalLink, MoreHorizontal, Trash2 } from "lucide-react";
import { useState } from "react";

interface Invoice {
  id: string;
  customer: string;
  amount: number;
  status: "Paid" | "Pending" | "Overdue";
}

const invoices: Invoice[] = [
  { id: "INV-1042", customer: "Selam Coffee Export", amount: 48_250, status: "Pending" },
  { id: "INV-1041", customer: "Abay Textiles", amount: 112_900, status: "Overdue" },
  { id: "INV-1040", customer: "Tana Logistics", amount: 23_475, status: "Paid" },
];

const tone = { Paid: "success", Pending: "info", Overdue: "warning" } as const;

export default function ContextMenuInvoiceRows() {
  const [pinned, setPinned] = useState<string[]>(["INV-1041"]);
  const [message, setMessage] = useState("Right-click a row, or use its actions button.");
  const { play } = useSound();

  function act(text: string) {
    setMessage(text);
    play("success");
  }

  return (
    <div className="grid w-full max-w-xl gap-3">
      <ul className="divide-y rounded-lg border bg-surface">
        {invoices.map((invoice) => (
          <ContextMenu key={invoice.id}>
            <ContextMenuTrigger asChild>
              <li className="flex items-center gap-3 px-4 py-3 text-sm data-[state=open]:bg-muted">
                <div className="min-w-0 flex-1">
                  <p className="font-medium">
                    {invoice.id}
                    {pinned.includes(invoice.id) ? (
                      <span className="ms-2 text-xs font-normal text-muted-foreground">Pinned</span>
                    ) : null}
                  </p>
                  <p className="truncate text-muted-foreground">{invoice.customer}</p>
                </div>
                <Badge tone={tone[invoice.status]} appearance="soft">
                  {invoice.status}
                </Badge>
                <span className="w-28 text-end tabular-nums">
                  {formatCurrency(invoice.amount, "ETB", { locale: "en-US" })}
                </span>
                {/* Context menus are hard to discover: every action is also here. */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <IconButton size="sm" label={`Actions for ${invoice.id}`}>
                      <MoreHorizontal />
                    </IconButton>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onSelect={() => act(`Opened ${invoice.id}.`)}>
                      Open invoice
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onSelect={() => act(`Copied the payment link for ${invoice.id}.`)}
                    >
                      Copy payment link
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </li>
            </ContextMenuTrigger>
            <ContextMenuContent className="w-60">
              <ContextMenuLabel>{invoice.id}</ContextMenuLabel>
              <ContextMenuItem onSelect={() => act(`Opened ${invoice.id}.`)}>
                <ExternalLink aria-hidden="true" />
                Open invoice
                <ContextMenuShortcut>Enter</ContextMenuShortcut>
              </ContextMenuItem>
              <ContextMenuItem onSelect={() => act(`Copied the payment link for ${invoice.id}.`)}>
                <Copy aria-hidden="true" />
                Copy payment link
              </ContextMenuItem>
              <ContextMenuSub>
                <ContextMenuSubTrigger>Mark as</ContextMenuSubTrigger>
                <ContextMenuSubContent>
                  <ContextMenuItem onSelect={() => act(`Marked ${invoice.id} as paid.`)}>
                    Paid
                  </ContextMenuItem>
                  <ContextMenuItem onSelect={() => act(`Marked ${invoice.id} as disputed.`)}>
                    Disputed
                  </ContextMenuItem>
                </ContextMenuSubContent>
              </ContextMenuSub>
              <ContextMenuCheckboxItem
                checked={pinned.includes(invoice.id)}
                onCheckedChange={(checked) =>
                  setPinned((current) =>
                    checked ? [...current, invoice.id] : current.filter((id) => id !== invoice.id),
                  )
                }
              >
                Pin to top
              </ContextMenuCheckboxItem>
              <ContextMenuSeparator />
              <ContextMenuItem variant="destructive" onSelect={() => act(`Voided ${invoice.id}.`)}>
                <Trash2 aria-hidden="true" />
                Void invoice
              </ContextMenuItem>
            </ContextMenuContent>
          </ContextMenu>
        ))}
      </ul>
      <p role="status" className="text-sm text-muted-foreground">
        {message}
      </p>
    </div>
  );
}
