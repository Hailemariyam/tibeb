import { CodeBlock, InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function FormPage() {
  return (
    <DocPage
      eyebrow="Forms"
      title="Form & Field"
      description="Forms validated by a Zod schema through React Hook Form, built from Field parts that connect every label, hint and error to its control."
    >
      <ImportSection
        code={`import { Form, FormErrorSummary, FormField, FormSubmit, useZodForm } from "@tibeb-ui/forms";
import { Field, FieldDescription, FieldError, FieldLabel } from "@tibeb-ui/ui";
import { z } from "zod";`}
      />
      <Section
        title="Validated form"
        description="The schema is the single source of truth for types and rules. Errors appear when a field loses focus, then update as the user types; on submit the first invalid field is focused."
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
      <Section
        title="Fieldset"
        description="FieldSet groups related fields under a FieldLegend, which screen readers announce when focus enters the group, and FieldGroup spaces them evenly. FieldGroup is a container, so two fields share a row once the group is wide enough, and a horizontal Field puts a checkbox before its label and description."
      >
        <Example name="form/fieldset" />
      </Section>
      <Section
        title="Horizontal layout"
        description="For settings pages, put the label and description beside the control. A Field connects its parts wherever they sit in the markup, so a wrapper div for the text keeps the wiring."
      >
        <Example name="form/horizontal" />
      </Section>
      <Section
        title="Choice cards"
        description="Wrap a radio or checkbox and its text in a Label to make the whole card clickable. has-data-[state=checked] styles the chosen card; aria-labelledby keeps the name to the title."
      >
        <Example name="form/choice-cards" />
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
          caption="FormSubmit and FormErrorSummary props"
          rows={[
            {
              name: "loadingText",
              type: "ReactNode",
              description:
                "FormSubmit: text shown with the spinner while onSubmit runs. Takes every Button prop except type and loading.",
            },
            {
              name: "title",
              type: "ReactNode",
              default: '"There is a problem"',
              description: "FormErrorSummary: the heading above the list of errors.",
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
              description:
                "vertical stacks label, control and messages; horizontal puts the control first, for a checkbox or switch.",
            },
          ]}
        />
        <PropsTable
          caption="Field parts (@tibeb-ui/ui)"
          rows={[
            {
              name: "FieldLabel",
              type: "LabelProps",
              description:
                "Points at the control and shows the required marker. Dimmed when the Field is disabled.",
            },
            {
              name: "FieldDescription",
              type: 'ComponentProps<"p">',
              description:
                "Hint text, added to the control's aria-describedby wherever it sits inside the Field.",
            },
            {
              name: "FieldError",
              type: 'ComponentProps<"p">',
              description:
                "Shows its children or the Field's error, and renders nothing while the Field is valid.",
            },
            {
              name: "FieldSet",
              type: 'ComponentProps<"fieldset">',
              description:
                "A native fieldset that groups fields or the choices of one question. disabled disables every control inside.",
            },
            {
              name: "FieldLegend",
              type: '{ variant?: "legend" | "label" }',
              description:
                "The group's title. legend is a small section heading; label matches a field label, for a question with choices.",
            },
            {
              name: "FieldGroup",
              type: 'ComponentProps<"div">',
              description:
                "Stacks fields with even spacing. A container named field-group, so children can use @sm/field-group: variants.",
            },
            {
              name: "FieldControl",
              type: "Slot",
              description:
                "Applies the id, aria-describedby, aria-invalid, required and disabled to a control that is not from TIBEB.",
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
          "Group related fields in a fieldset with a legend, and a radio group by its legend's id, so the group's name is read when focus enters it.",
        ]}
      />
    </DocPage>
  );
}
