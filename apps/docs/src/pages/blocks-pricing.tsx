import { BlockPreview } from "../components/block-preview.js";
import { CodeBlock } from "../components/code-block.js";
import {
  AccessibilityNotes,
  DocPage,
  ImportSection,
  Prose,
  Section,
} from "../components/doc-page.js";
import { PropsTable } from "../components/props-table.js";

const planCode = `const plans: PricingPlan[] = [
  {
    id: "pro",
    name: "Pro",
    prices: { monthly: 24, yearly: 19 }, // 0 shows "Free", null shows customPrice
    highlighted: true,
    badge: "Most popular",
    features: ["10 apps", { label: "Preview environments", included: false }],
    action: { label: "Start Pro", href: "/signup?plan=pro" },
    // or: action: { label: "Contact sales", onSelect: (plan, period) => openForm(plan) }
  },
];`;

export function PricingBlocksPage() {
  return (
    <DocPage
      eyebrow="Blocks"
      title="Pricing"
      description="Plans side by side with a billing-period switch, and a full comparison table. Prices come from your data and are formatted for the currency and locale you give."
    >
      <Prose>
        <p>
          Plans, prices and a feature-by-feature comparison, all from your own data. Switch a
          preview to Phone, or drag the handle beside it, to watch the plans stack into one column
          and the comparison table become a scroll area.
        </p>
      </Prose>
      <ImportSection
        code={`import { PlanComparison, PricingSection, type PricingPlan } from "@tibeb-ui/blocks";`}
      />
      <BlockPreview
        name="blocks/pricing"
        title="Plans"
        description="Four plans in dollars with a controlled billing period. Free, custom and highlighted plans, links and a callback action."
      />
      <Section
        title="Plan data"
        description="Each plan has a price per billing period. Periods are yours to define: monthly and yearly by default, or quarterly, per seat, per term."
      >
        <CodeBlock code={planCode} label="A plan" />
      </Section>
      <BlockPreview
        name="blocks/plan-comparison"
        title="Comparison table"
        description="Every feature by plan. true and false show a check or a dash with spoken text; anything else is shown as written."
      />
      <Section title="Props">
        <PropsTable
          caption="PricingSection props"
          rows={[
            { name: "plans", type: "PricingPlan[]", description: "The plans, in order." },
            {
              name: "currency",
              type: "string",
              description: "An ISO 4217 code such as ETB or USD.",
            },
            {
              name: "locale",
              type: "string",
              description: "Number formatting; defaults to the browser's.",
            },
            {
              name: "periods",
              type: "BillingPeriod[]",
              default: "monthly, yearly",
              description: "{ id, label, suffix, note }. With one period the switch is hidden.",
            },
            {
              name: "period / defaultPeriod / onPeriodChange",
              type: "string",
              description: "The chosen period, controlled or not.",
            },
            { name: "footer", type: "ReactNode", description: "Tax notes or a comparison link." },
          ]}
        />
        <PropsTable
          caption="PlanComparison props"
          rows={[
            {
              name: "plans",
              type: "{ id, name, highlighted }[]",
              description: "The columns.",
            },
            {
              name: "groups",
              type: "{ title, rows }[]",
              description: "Rows are { feature, description, values } with a value per plan id.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "The billing switch is a group of native radio buttons with a legend, so arrow keys move between periods.",
          "Each plan is an article named by the plan, and its button is described by the plan name, so “Start Pro” is never ambiguous.",
          "Included and excluded features are spoken, not only shown with icons.",
          "The comparison is a real table with column, row and group headers. When it is wider than the screen it scrolls, and the scroll area can take focus for keyboard users.",
        ]}
      />
    </DocPage>
  );
}
