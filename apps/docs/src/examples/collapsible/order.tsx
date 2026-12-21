import {
  Badge,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@tibeb-ui/ui";
import { ChevronDown } from "lucide-react";
import { useState } from "react";

const items = [
  { name: "Netela, handwoven cotton", quantity: 1, price: 2400 },
  { name: "Yirgacheffe coffee, 250 g", quantity: 2, price: 320 },
  { name: "Clay jebena, small", quantity: 1, price: 370 },
];
const birr = (amount: number) =>
  `ETB ${amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}`;
const total = items.reduce((sum, item) => sum + item.quantity * item.price, 0);

export default function CollapsibleOrder() {
  const [open, setOpen] = useState(false);

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Order A-2041</CardTitle>
        <CardDescription>Placed 18 December · to Bole, Addis Ababa</CardDescription>
        <CardAction>
          <Badge tone="info">Out for delivery</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <Collapsible open={open} onOpenChange={setOpen}>
          <div className="flex items-center justify-between gap-3 rounded-lg bg-muted px-3 py-2">
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Total</p>
              <p className="font-semibold whitespace-nowrap tabular-nums">{birr(total)}</p>
            </div>
            <CollapsibleTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                endIcon={
                  <ChevronDown className="transition-transform duration-200 group-data-[state=open]/button:rotate-180 motion-reduce:transition-none" />
                }
              >
                {open ? "Hide items" : `Show ${items.length} items`}
              </Button>
            </CollapsibleTrigger>
          </div>
          <CollapsibleContent>
            <ul className="divide-y pt-2 text-sm">
              {items.map((item) => (
                <li key={item.name} className="flex items-baseline gap-3 px-3 py-2.5">
                  <span className="text-muted-foreground tabular-nums">{item.quantity}×</span>
                  <span className="min-w-0 flex-1">{item.name}</span>
                  <span className="tabular-nums">{birr(item.quantity * item.price)}</span>
                </li>
              ))}
              <li className="flex justify-between px-3 py-2.5 text-muted-foreground">
                <span>Delivery</span>
                <span>Free</span>
              </li>
            </ul>
          </CollapsibleContent>
        </Collapsible>
      </CardContent>
    </Card>
  );
}
