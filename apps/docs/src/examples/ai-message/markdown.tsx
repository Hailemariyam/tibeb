import { MessageResponse } from "@tibeb-ui/ai";

const markdown = `## Shipment plan for lot SID-G1-0412

The lot is **ready to ship**. Two things are left before Friday's cut-off:

1. Book the truck from *Hawassa* to Djibouti
2. Send the phytosanitary certificate to the buyer
   - Scan it as PDF
   - Copy \`logistics@example.com\`

| Step | Owner | Due |
| :-- | :-- | --: |
| Truck booking | Dawit | Wed |
| Certificate | Selam | Thu |

> Rates go up on 1 January, so book this week.

Track the vessel on the [port calendar](https://example.com/ships/djibouti). The booking call looks like this:

\`\`\`ts
await bookTruck({ lot: "SID-G1-0412", from: "Hawassa", to: "Djibouti", bags: 320 });
\`\`\`

~~Air freight~~ is not needed for this lot.`;

export default function ResponseMarkdown() {
  // The page section is an h2, so "##" should be an h3: headingLevel sets the level of "#".
  return (
    <MessageResponse headingLevel={2} className="w-full max-w-2xl">
      {markdown}
    </MessageResponse>
  );
}
