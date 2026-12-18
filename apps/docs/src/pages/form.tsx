import { CodeBlock, InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function FormPage() {
  return (
    <DocPage
      eyebrow="Forms"
      title="Form & Field"
      description="Accessible forms with React Hook Form and Zod. The schema is the single source of truth for types and validation; TIBEB connects labels, hints and errors for you."
    >
      <ImportSection
        code={`import { Form, FormErrorSummary, FormField, FormSubmit, useZodForm } from "@tibeb-ui/forms";
import { z } from "zod";`}
      />
      <Section
        title="Validated form"
        description="Errors appear when a field loses focus, then update as the user types. On submit, the first invalid field is focused."
      >
        <CodeBlock
          label="Schema and form"
          code={`const schema = z.object({
  tin: z.string().regex(/^\\d{10}$/, "Enter the 10-digit TIN, numbers only"),
});

const form = useZodForm(schema, { defaultValues: { tin: "" } });

<Form form={form} onSubmit={(values) => save(values)}>
  <FormField
    control={form.control}
    name="tin"
    label="TIN"
    render={({ field }) => <Input inputMode="numeric" {...field} />}
  />
  <FormSubmit>Save</FormSubmit>
</Form>`}
        />
        <Example name="form/registration" />
      </Section>
      <Section
        title="Error summary"
        description="For longer forms, list every problem at the top. Create the form with shouldFocusError: false so the summary takes focus. If onSubmit throws, its message appears here too."
      >
        <Example name="form/error-summary" />
      </Section>
      <Section
        title="Field without a form library"
        description="Field is in @tibeb-ui/ui and works with any state. TIBEB controls inside it pick up the id, description, error and required state."
      >
        <Example name="form/field" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="FormField props"
          rows={[
            {
              name: "control",
              type: "Control",
              description: "form.control, for typed field names.",
            },
            { name: "name", type: "FieldPath", description: "The field in the schema." },
            {
              name: "render",
              type: "({ field, fieldState }) => ReactNode",
              description:
                "Renders the control. Spread field onto TIBEB inputs; map value and onChange for others.",
            },
            { name: "label", type: "ReactNode", description: "Visible label." },
            { name: "description", type: "ReactNode", description: "Hint read with the control." },
            {
              name: "required",
              type: "boolean",
              description: "Shows the marker and sets required. Validation stays in the schema.",
            },
            {
              name: "orientation",
              type: '"vertical" | "horizontal"',
              default: '"vertical"',
              description: "Horizontal puts the control first, for checkboxes and switches.",
            },
          ]}
        />
        <PropsTable
          caption="Form props"
          rows={[
            { name: "form", type: "UseFormReturn", description: "From useZodForm or useForm." },
            {
              name: "onSubmit",
              type: "(values) => unknown",
              description:
                "Receives the parsed schema output. If it throws, the message is shown by FormErrorSummary.",
            },
            {
              name: "onInvalid",
              type: "(errors) => void",
              description: "Called when validation fails.",
            },
            {
              name: "submitErrorFallback",
              type: "string",
              default: '"Something went wrong. Try again."',
              description: "Used when onSubmit throws without a message.",
            },
          ]}
        />
        <PropsTable
          caption="Field props (@tibeb-ui/ui)"
          rows={[
            {
              name: "error",
              type: "ReactNode",
              description: "Error message. Marks the control invalid.",
            },
            {
              name: "invalid",
              type: "boolean",
              description: "Marks the control invalid without a message.",
            },
            {
              name: "required / disabled",
              type: "boolean",
              description: "Applied to the control and label.",
            },
            {
              name: "controlId",
              type: "string",
              description: "Id for the control. Generated when omitted.",
            },
            {
              name: "orientation",
              type: '"vertical" | "horizontal"',
              default: '"vertical"',
              description: "Layout.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          <>
            Each control gets its label via <InlineCode>for</InlineCode>/<InlineCode>id</InlineCode>
            , and its hint and error via <InlineCode>aria-describedby</InlineCode>; invalid controls
            get <InlineCode>aria-invalid</InlineCode>.
          </>,
          "Browser validation bubbles are turned off: they cannot be styled or translated, and are inconsistent across screen readers.",
          "Write errors that say how to fix the problem: “Enter the 10-digit TIN, numbers only”, not “Invalid”.",
          "The submit button stays focusable while busy and announces its state with aria-busy.",
          "The error summary's links move focus to each field.",
        ]}
      />
    </DocPage>
  );
}
