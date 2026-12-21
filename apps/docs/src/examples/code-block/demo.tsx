import { CodeBlock } from "@tibeb-ui/data-display";

const code = `import { formatCurrency } from "@tibeb-ui/utils";

interface Lot {
  region: "Sidama" | "Yirgacheffe" | "Guji";
  bags: number; // 60 kg each
  pricePerKg: number; // USD
}

/** The lot's value in birr, at today's rate from the National Bank. */
export function lotValue(lot: Lot, birrPerDollar: number) {
  const kilograms = lot.bags * 60;
  const total = kilograms * lot.pricePerKg * birrPerDollar;
  return formatCurrency(total, "ETB");
}`;

export default function CodeBlockDemo() {
  return (
    <CodeBlock
      className="w-full max-w-2xl"
      filename="lib/lot-value.ts"
      language="ts"
      showLineNumbers
      highlightLines={[12, 13]}
      code={code}
    />
  );
}
