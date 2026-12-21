import { CodeBlock, InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function MultiStepFormPage() {
  return (
    <DocPage
      eyebrow="Forms"
      title="Multi-step form"
      description="A long form split into steps with a stepper, where each step is validated before moving on, values are kept across steps, and the last step submits everything."
    >
      <ImportSection code={`import { MultiStepForm, useZodForm } from "@tibeb-ui/forms";`} />
      <Section
        title="Merchant onboarding"
        description="Try continuing with empty fields, choosing Telebirr with a bank account number, or going back through the stepper."
      >
        <Example name="multi-step-form/onboarding" />
      </Section>
      <Section
        title="Defining steps"
        description="Each step lists the fields that Continue validates; a review step lists none. labels.submit names the button on the last step."
      >
        <CodeBlock
          label="Steps"
          code={`<MultiStepForm
  form={form}
  onSubmit={createMerchant}
  labels={{ submit: "Create merchant account" }}
  steps={[
    { id: "business", title: "Business details", fields: ["businessName", "tin"], content: <BusinessFields /> },
    { id: "payout", title: "Payouts", fields: ["bank", "account"], content: <PayoutFields /> },
    { id: "review", title: "Review", content: <Review /> },
  ]}
/>`}
        />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="MultiStepForm props"
          rows={[
            { name: "form", type: "UseFormReturn", description: "From useZodForm or useForm." },
            {
              name: "steps",
              type: "FormStep[]",
              description: "{ id, title, description?, fields?, content }.",
            },
            {
              name: "onSubmit",
              type: "(values) => unknown",
              description: "Called from the last step once everything is valid.",
            },
            {
              name: "step / defaultStep / onStepChange",
              type: "number / number / (step) => void",
              description: "Control the visible step, e.g. to sync it with the URL.",
            },
            {
              name: "labels",
              type: "Partial<MultiStepFormLabels>",
              description:
                "back, next, submit, stepCount(step, total), progress, statusLabels. Translate them.",
            },
            {
              name: "headingLevel",
              type: "2 | 3 | 4",
              default: "2",
              description: "Level of the step heading.",
            },
            {
              name: "footer",
              type: "ReactNode",
              description: "Rendered above the buttons, e.g. a FormErrorSummary.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "On each step change, focus moves to the new step's heading, and “Step 2 of 4” is read with it.",
          <>
            “Continue” is the form's submit button, so Enter in a field moves on after validating
            the step. Only the last step calls <InlineCode>onSubmit</InlineCode>.
          </>,
          "If a rule spanning steps fails on submit, the form returns to the step with the error.",
          "The stepper lets users go back to completed steps; upcoming steps cannot be skipped.",
        ]}
      />
    </DocPage>
  );
}
