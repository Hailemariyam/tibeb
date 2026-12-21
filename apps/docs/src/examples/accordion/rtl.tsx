import type { Direction } from "@tibeb-ui/core";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  DirectionScope,
} from "@tibeb-ui/ui";

// Amharic is written left to right in Ge'ez script; Arabic shows the mirrored layout.
const faqs: {
  lang: string;
  dir: Direction;
  name: string;
  note: string;
  items: [string, string][];
}[] = [
  {
    lang: "am",
    dir: "ltr",
    name: "አማርኛ",
    note: "Left to right",
    items: [
      [
        "ዕቃዬ መቼ ይደርሳል?",
        "አዲስ አበባ ውስጥ ከቀኑ 8 ሰዓት በፊት ያዘዙት ዕቃ በዚያው ቀን ይደርሳል። ወደ ሌሎች ከተሞች ከ2 እስከ 4 የሥራ ቀናት ይወስዳል።",
      ],
      ["በምን መክፈል እችላለሁ?", "ሁሉም ዋጋዎች በብር ናቸው። በሞባይል ገንዘብ፣ በባንክ ማስተላለፍ ወይም በካርድ መክፈል ይችላሉ።"],
      ["ዕቃ መመለስ እችላለሁ?", "ያልተለበሱ ዕቃዎችን በ14 ቀናት ውስጥ መመለስ ይችላሉ። ገንዘብዎ በ5 የሥራ ቀናት ውስጥ ይመለሳል።"],
    ],
  },
  {
    lang: "ar",
    dir: "rtl",
    name: "العربية",
    note: "Right to left",
    items: [
      [
        "متى يصل طلبي؟",
        "تصل الطلبات داخل أديس أبابا في اليوم نفسه إذا طلبتها قبل الثانية ظهرًا، وخلال يومين إلى أربعة أيام عمل إلى المدن الأخرى.",
      ],
      [
        "كيف أدفع؟",
        "جميع الأسعار بالبر الإثيوبي. ادفع عبر محفظة الهاتف أو التحويل البنكي أو البطاقة.",
      ],
      [
        "هل يمكنني إرجاع منتج؟",
        "يمكنك إرجاع المنتجات غير المستعملة خلال ١٤ يومًا، ويُعاد المبلغ خلال ٥ أيام عمل.",
      ],
    ],
  },
];

export default function AccordionRtl() {
  return (
    <div className="grid w-full max-w-3xl gap-6 sm:grid-cols-2">
      {faqs.map((faq) => (
        <DirectionScope
          key={faq.lang}
          dir={faq.dir}
          lang={faq.lang}
          className="rounded-xl border bg-surface px-4 py-2 text-surface-foreground"
        >
          <p className="pt-2 text-xs font-medium text-muted-foreground">
            {faq.name} <span lang="en">· {faq.note}</span>
          </p>
          <Accordion type="single" collapsible defaultValue="0">
            {faq.items.map(([question, answer], index) => (
              <AccordionItem key={question} value={String(index)}>
                <AccordionTrigger>{question}</AccordionTrigger>
                <AccordionContent className="leading-7">{answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </DirectionScope>
      ))}
    </div>
  );
}
