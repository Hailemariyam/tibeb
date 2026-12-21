import { CodeBlockGroup } from "@tibeb-ui/data-display";

const page = `import { OrderForm } from "./order-form";

export default function NewOrderPage() {
  return (
    <main className="mx-auto max-w-xl p-6">
      <h1 className="text-2xl font-semibold">New export order</h1>
      <OrderForm warehouse="Hawassa" />
    </main>
  );
}`;

const styles = `.order-form {
  display: grid;
  gap: 1rem;
  /* Leave room for the Amharic labels. */
  line-height: 1.75;
}`;

const data = `{
  "warehouse": "Hawassa",
  "grade": "G1",
  "bags": 320,
  "organic": true
}`;

export default function CodeBlockFiles() {
  return (
    <CodeBlockGroup
      className="w-full max-w-2xl"
      label="Files"
      showLineNumbers
      items={[
        { value: "page", label: "page.tsx", language: "tsx", code: page },
        { value: "css", label: "order-form.css", language: "css", code: styles },
        { value: "json", label: "order.json", language: "json", code: data },
      ]}
    />
  );
}
