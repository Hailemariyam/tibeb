import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, Button } from "@tibeb-ui/ui";
import { MessageCircle } from "lucide-react";

const questions = [
  {
    value: "delivery",
    question: "How fast do you deliver in Addis Ababa?",
    answer:
      "Orders placed before 2 PM arrive the same evening in Bole, Kirkos and Yeka. Every other sub-city gets next-day delivery, and couriers reach Hawassa, Bahir Dar and Dire Dawa in two to four working days.",
  },
  {
    value: "fees",
    question: "What does delivery cost?",
    answer:
      "Delivery inside Addis Ababa is free on orders over ETB 2,500 and ETB 150 below that. Regional delivery starts at ETB 400, and you see the exact fee before you pay.",
  },
  {
    value: "payment",
    question: "How can I pay?",
    answer:
      "Every price is in Ethiopian birr. Pay by mobile money, bank transfer or card, or pay cash when your order arrives in Addis Ababa, for orders under ETB 10,000.",
  },
  {
    value: "returns",
    question: "Can I return or exchange an item?",
    answer:
      "Send back unworn items in their original wrapping within 14 days for a full refund to the way you paid. Pieces woven to your measurements can be exchanged but not refunded.",
  },
  {
    value: "gifts",
    question: "Do you wrap gifts?",
    answer:
      "Yes. Add gift wrapping in the cart for ETB 120 and write a note in English or Amharic. We leave the prices off the receipt.",
  },
];

export default function AccordionFaq() {
  return (
    <div className="@container w-full max-w-3xl">
      <div className="grid gap-6 @2xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] @2xl:gap-12">
        <div className="space-y-3">
          <p className="text-sm font-medium text-muted-foreground">Help centre</p>
          <h3 className="text-2xl font-semibold tracking-tight text-balance">
            Questions before you order
          </h3>
          <p className="text-sm leading-6 text-muted-foreground">
            Delivery, payment and returns at Netela &amp; Co., a shop for handwoven goods in Addis
            Ababa.
          </p>
          <Button variant="outline" size="sm" startIcon={<MessageCircle aria-hidden="true" />}>
            Chat with us
          </Button>
        </div>
        {/* The page heading above is an h3, so each question is an h4. */}
        <Accordion type="single" collapsible defaultValue="delivery" headingLevel={4}>
          {questions.map((item) => (
            <AccordionItem key={item.value} value={item.value}>
              <AccordionTrigger>{item.question}</AccordionTrigger>
              <AccordionContent className="leading-6">{item.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </div>
  );
}
