import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function PasswordInputPage() {
  return (
    <DocPage
      eyebrow="Forms"
      title="Password input"
      description="A password field with a show and hide button and a Caps Lock warning, and a strength meter with a requirements checklist."
    >
      <ImportSection
        code={`import { checkPassword, PasswordInput, PasswordStrength } from "@tibeb-ui/forms";`}
      />
      <Section
        title="Choosing a password"
        description="The meter and checklist follow the value as it is typed. checkPassword applies the same rules when the form is submitted, or in a schema refinement."
      >
        <Example name="password-input/sign-up" />
      </Section>
      <Section
        title="Signing in"
        description="Without the meter, PasswordInput is a drop-in for Input: set autoComplete to current-password so password managers fill it. defaultVisible starts with the text shown, for a value meant to be read out."
      >
        <Example name="password-input/sign-in" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="PasswordInput props"
          rows={[
            {
              name: "visible / defaultVisible / onVisibleChange",
              type: "boolean",
              description: "Whether the password is shown as text.",
            },
            {
              name: "capsLockWarning",
              type: "boolean",
              default: "true",
              description: "Warns below the field while Caps Lock is on.",
            },
            {
              name: "labels",
              type: "{ show, capsLock }",
              description: "The toggle's accessible name and the warning text.",
            },
            {
              name: "...props",
              type: "InputProps",
              description: "Everything Input takes except type, such as autoComplete.",
            },
          ]}
        />
        <PropsTable
          caption="PasswordStrength props"
          rows={[
            { name: "value", type: "string", description: "The password to rate." },
            {
              name: "rules",
              type: "PasswordRule[]",
              default: "defaultPasswordRules",
              description:
                "{ id, label, test } each. The defaults ask for 12 characters, both cases, a number and a symbol.",
            },
            {
              name: "showRules",
              type: "boolean",
              default: "true",
              description: "Shows the checklist under the meter.",
            },
            {
              name: "labels",
              type: "{ meter, empty, levels, met, unmet }",
              description: "The meter name, its five level names and the checklist prefixes.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          <>
            The show button is a toggle with <InlineCode>aria-pressed</InlineCode>, so it reads as
            “Show password, toggle button, not pressed”.
          </>,
          "The Caps Lock warning appears in a polite live region below the field, and clears when focus leaves it.",
          "The meter is a progressbar whose value is read as a word, such as “Strong”, and each requirement is read as “Done” or “Not yet”, not only shown with color and icons.",
          "Pasting stays allowed, so password managers work.",
          "Inside a Field the input gets the label, description and error like any Input; the show button keeps its own name.",
        ]}
      />
    </DocPage>
  );
}
