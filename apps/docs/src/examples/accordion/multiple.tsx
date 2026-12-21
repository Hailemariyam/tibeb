import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@tibeb-ui/ui";

const sizes = [
  { label: "Length", value: "250 cm" },
  { label: "Width", value: "110 cm" },
  { label: "Weight", value: "380 g" },
];

export default function AccordionMultiple() {
  return (
    <div className="w-full max-w-md space-y-4">
      <div className="space-y-1">
        <h3 className="text-lg font-semibold tracking-tight">Shiro Meda netela</h3>
        <p className="text-sm text-muted-foreground">
          Handspun cotton with a green and gold tibeb border · ETB 2,400
        </p>
      </div>
      <Accordion type="multiple" defaultValue={["materials", "size"]} headingLevel={4}>
        <AccordionItem value="materials">
          <AccordionTrigger>Materials</AccordionTrigger>
          <AccordionContent className="leading-6">
            Handspun Ethiopian cotton, woven on a pit loom in Addis Ababa. The border is silk
            thread, dyed with plant colours.
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="size">
          <AccordionTrigger>Size</AccordionTrigger>
          <AccordionContent>
            <dl className="grid grid-cols-3 gap-2">
              {sizes.map((size) => (
                <div key={size.label} className="rounded-md bg-muted px-3 py-2">
                  <dt className="text-xs">{size.label}</dt>
                  <dd className="font-medium text-foreground tabular-nums">{size.value}</dd>
                </div>
              ))}
            </dl>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="care">
          <AccordionTrigger>Care</AccordionTrigger>
          <AccordionContent className="leading-6">
            Hand wash cold with mild soap and dry flat in the shade. Iron the cotton on low heat,
            never the silk border.
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="delivery">
          <AccordionTrigger>Delivery</AccordionTrigger>
          <AccordionContent className="leading-6">
            Free in Addis Ababa on orders over ETB 2,500. Ships in a cloth bag, folded with tissue.
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
