import { CodeBlock, InlineCode } from "../components/code-block.js";
import { DocPage, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function CardPage() {
  return (
    <DocPage
      eyebrow="Data display"
      title="Card"
      description="Groups related content and actions. Built from composable parts whose padding follows the theme density."
    >
      <Section title="Import">
        <CodeBlock
          label="Import"
          code={`import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@tibeb-ui/ui";`}
        />
      </Section>
      <Section title="Basic card">
        <Example name="card/basic" />
      </Section>
      <Section
        title="Header action"
        description={
          <>
            Place a badge, button or menu in <InlineCode>CardAction</InlineCode> to align it with
            the title.
          </>
        }
      >
        <Example name="card/stat" />
      </Section>
      <Section title="Variants">
        <Example name="card/variants" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="Card props"
          rows={[
            {
              name: "Card variant",
              type: '"elevated" | "outline" | "filled"',
              default: '"elevated"',
              description: "Border, shadow and fill treatment.",
            },
            {
              name: "CardTitle as",
              type: '"h1"–"h6" | "div"',
              default: '"h3"',
              description: "Choose the heading level that fits the page outline.",
            },
          ]}
        />
      </Section>
      <Section title="Accessibility">
        <ul className="max-w-content list-disc space-y-2 ps-6">
          <li>
            Card titles are headings by default so screen reader users can navigate between cards.
          </li>
          <li>
            Set <InlineCode>as</InlineCode> to keep heading levels sequential on each page.
          </li>
        </ul>
      </Section>
    </DocPage>
  );
}
