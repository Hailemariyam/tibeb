import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@tibeb-ui/ui";
import { PackagePlus, Store, Truck, Wallet } from "lucide-react";

const steps = [
  {
    value: "shop",
    icon: Store,
    title: "Open your shop",
    body: "Choose a shop name and a pickup address. Shops inside Addis Ababa can offer same-day delivery from the first order.",
  },
  {
    value: "products",
    icon: PackagePlus,
    title: "List your first product",
    body: "Add photos, a price in ETB and how many you have in stock. Drafts stay private until you publish them.",
  },
  {
    value: "shipping",
    icon: Truck,
    title: "Choose how you ship",
    body: "Hand orders to our couriers at your door, or drop them at a partner office in Hawassa, Adama or Bahir Dar.",
  },
  {
    value: "payouts",
    icon: Wallet,
    title: "Get paid every Friday",
    body: "Sales reach your bank account each Friday, minus a 6% fee. A statement in English and Amharic comes with every payout.",
  },
];

export default function AccordionContained() {
  return (
    <Accordion
      type="single"
      collapsible
      defaultValue="shop"
      variant="contained"
      className="max-w-lg"
    >
      {steps.map(({ value, icon: Icon, title, body }) => (
        <AccordionItem key={value} value={value}>
          <AccordionTrigger>
            <Icon aria-hidden="true" className="text-muted-foreground" />
            {title}
          </AccordionTrigger>
          {/* Indent the answer to line up with the title, past the icon. */}
          <AccordionContent className="ps-11 leading-6">{body}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
