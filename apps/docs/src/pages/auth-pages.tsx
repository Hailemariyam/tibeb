import { CodeBlock, InlineCode } from "../components/code-block.js";
import {
  AccessibilityNotes,
  DocPage,
  ImportSection,
  Prose,
  Section,
} from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

const routerCode = `import { LinkProvider, type LinkComponentProps } from "@tibeb-ui/ui";
import { Link } from "react-router";

// Pass every prop on, so button-styled links keep their classes and focus ring.
function RouterLink({ href, ...props }: LinkComponentProps) {
  return <Link to={href} {...props} />;
}

export function App() {
  return (
    <LinkProvider linkComponent={RouterLink}>
      <Routes />
    </LinkProvider>
  );
}`;

const backendCode = `<LoginPage
  onSubmit={async ({ identifier, password, remember }) => {
    const response = await fetch("/api/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: identifier, password, remember }),
    });
    // A thrown message appears above the form; the fields keep their values.
    if (!response.ok) throw new Error((await response.json()).message);
    navigate("/dashboard");
  }}
/>`;

export function AuthPagesPage() {
  return (
    <DocPage
      eyebrow="Pages"
      title="Authentication"
      description="Ten ready-made pages for signing in, signing up and getting back into an account. They validate input, show progress and errors, and manage focus; your app supplies the backend through typed callbacks."
    >
      <ImportSection
        code={`import { LoginPage, RegisterPage, TwoFactorPage } from "@tibeb-ui/pages";
import { AuthLayout } from "@tibeb-ui/layouts";`}
      />
      <Section
        title="Sign in"
        description="LoginPage inside the split AuthLayout, with a passkey and SSO option. Throwing from onSubmit shows the message above the form; the SSO button shows a provider error the same way."
      >
        <Example name="auth/login" className="block p-0 sm:p-0" />
      </Section>
      <Section
        title="Connect your backend"
        description="Every page takes async callbacks. Resolve to move on; throw an Error to show its message. Pages never store tokens or call an API themselves."
      >
        <CodeBlock code={backendCode} label="Signing in with fetch" />
      </Section>
      <Section
        title="Connect your router"
        description="Links, including button-styled ones, render the link component from LinkProvider in @tibeb-ui/ui. One provider connects pages, blocks and layouts; without one, links are plain anchors."
      >
        <CodeBlock code={routerCode} label="React Router adapter" />
      </Section>
      <Section
        title="Create an account"
        description="The strength meter and checklist follow the password as it is typed. Linking terms or a privacy policy adds a required agreement checkbox. Try selam.bekele@example.com to see a taken email."
      >
        <Example name="auth/register" />
      </Section>
      <Section
        title="Forgot and reset password"
        description="The request page confirms with a masked email and a timed resend. The reset page checks the new password twice and can sign out other devices."
      >
        <Example name="auth/forgot-password" />
        <Example name="auth/reset-password" />
      </Section>
      <Section
        title="One-time code"
        description="The code is checked as soon as the last digit is typed. A wrong code is cleared so the next attempt starts fresh. Use 246810."
      >
        <Example name="auth/otp" />
      </Section>
      <Section
        title="Two-step verification"
        description="An authenticator code by default, with switches to SMS or a backup code. Focus follows each switch into the new field. Use 135790, or the backup code 4F7K-29QX."
      >
        <Example name="auth/two-factor" />
      </Section>
      <Section
        title="Email verification"
        description="One page for every step after sign-up: waiting for the click, checking the link, done, and expired or invalid links with a way to get a new one."
      >
        <Example name="auth/email-verification" />
      </Section>
      <Section
        title="Session expired"
        description="Lets people unlock with their password and keep their work, or sign in as someone else. The reason changes the wording: inactivity, an expired session or a sign-in elsewhere."
      >
        <Example name="auth/session-expired" />
      </Section>
      <Section
        title="Authentication errors"
        description="Plain-language explanations for failed sign-ins, with a retry that waits for a lockout to end and copyable details for support."
      >
        <Example name="auth/auth-error" />
      </Section>
      <Section
        title="Account recovery"
        description="Finds the account, offers the recovery methods your API returns, verifies a code and hands over to a password reset. Try selam.bekele@example.com; any other value shows the support route."
      >
        <Example name="auth/account-recovery" />
      </Section>
      <Section title="Callbacks">
        <PropsTable
          caption="Main callbacks of each page"
          rows={[
            {
              name: "LoginPage",
              type: "onSubmit({ identifier, password, remember })",
              description:
                'identifier is "email", "username" or "phone". Providers take onSelect; links take forgotPasswordHref and registerHref.',
            },
            {
              name: "RegisterPage",
              type: "onSubmit({ name, email, password, acceptTerms })",
              description: "collectName, passwordRules, termsHref and privacyHref shape the form.",
            },
            {
              name: "ForgotPasswordPage",
              type: "onSubmit(email)",
              description: "Called again by “Send again” after resendCooldown seconds.",
            },
            {
              name: "ResetPasswordPage",
              type: "onSubmit({ password, signOutEverywhere })",
              description: "Then onContinue or loginHref.",
            },
            {
              name: "OtpVerificationPage",
              type: "onVerify(code), onResend()",
              description: "destination is shown as given, so mask it with maskPhone or maskEmail.",
            },
            {
              name: "TwoFactorPage",
              type: "onVerify({ method, code, trustDevice })",
              description: 'methods lists "app", "sms" and "backup"; onSendSms sends the SMS code.',
            },
            {
              name: "EmailVerificationPage",
              type: "status, onResend()",
              description:
                '"pending", "verifying", "verified", "expired" or "failed", set by your app.',
            },
            {
              name: "SessionExpiredPage",
              type: "onUnlock(password)",
              description: 'reason is "inactive", "expired" or "elsewhere".',
            },
            {
              name: "AuthErrorPage",
              type: "kind, onRetry()",
              description:
                "unlockAt disables retry until the time passes; code and reference appear in the details.",
            },
            {
              name: "AccountRecoveryPage",
              type: "onFindAccount(id) → options, onSendCode(option), onVerify(option, code)",
              description: "An empty list of options sends people to supportHref.",
            },
          ]}
        />
        <Prose>
          <p>
            Every page also takes <InlineCode>labels</InlineCode> to translate or reword any text,
            and exports its defaults, such as <InlineCode>defaultLoginLabels</InlineCode>.
          </p>
        </Prose>
      </Section>
      <AccessibilityNotes
        items={[
          "Each page starts with a single level 1 heading that says what the page is for.",
          "Errors are announced: field messages are tied to their inputs, and failed submissions appear in an alert above the form.",
          "When a page changes step, such as after sending a reset link or choosing a recovery method, focus moves to the new heading so screen reader and keyboard users know where they are.",
          "Inputs use the right autocomplete values (username, current-password, new-password, one-time-code) so password managers and phones can fill them.",
          "Countdowns update quietly: resend buttons show the seconds left without interrupting, and lockouts are announced by the minute.",
          "Nothing expires while someone is typing; codes can always be requested again.",
        ]}
      />
    </DocPage>
  );
}
