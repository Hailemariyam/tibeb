import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function OTPInputPage() {
  return (
    <DocPage
      eyebrow="Forms"
      title="OTP input"
      description="A one-time code field with one box per character, for sign-in and payment confirmation codes."
    >
      <ImportSection
        code={`import { OTPInput, REGEXP_ONLY_DIGITS_AND_CHARS } from "@tibeb-ui/forms";`}
      />
      <Section
        title="Confirming a payment"
        description="onComplete runs when the last box is filled, so the code can be checked without a submit button. The result plays the success or error sound."
      >
        <Example name="otp-input/verify" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="OTPInput props"
          rows={[
            { name: "length", type: "number", default: "6", description: "Number of characters." },
            {
              name: "value / defaultValue / onValueChange",
              type: "string",
              description: "The code typed so far.",
            },
            {
              name: "onComplete",
              type: "(value: string) => void",
              description: "Called once every box is filled.",
            },
            {
              name: "groups",
              type: "number[]",
              description: "Boxes per visual group, e.g. [3, 3] for “123 456”.",
            },
            {
              name: "pattern",
              type: "string",
              default: "REGEXP_ONLY_DIGITS",
              description: "Characters allowed. Letters switch the mobile keyboard to text.",
            },
            { name: "size", type: '"md" | "lg"', default: '"md"', description: "Box size." },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "It is a single native text input under the boxes, so screen readers, typing, pasting and password managers treat it as one field.",
          <>
            <InlineCode>autocomplete="one-time-code"</InlineCode> lets phones offer the code from
            the SMS, and digits-only codes open the numeric keyboard.
          </>,
          "Inside a Field it picks up the label, description, error and disabled state.",
          "Do not add a time limit that expires while someone is still typing; offer a way to resend the code instead.",
        ]}
      />
    </DocPage>
  );
}
