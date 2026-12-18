import { toast } from "@tibeb-ui/feedback";
import { RegisterPage } from "@tibeb-ui/pages";
import { type LinkComponentProps, LinkProvider } from "@tibeb-ui/ui";

function wait(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

// In your app this is your router's link. Here it shows where each link goes instead of leaving.
function PreviewLink({ href, onClick, children, ...props }: LinkComponentProps) {
  return (
    <a
      href={href}
      onClick={(event) => {
        onClick?.(event);
        event.preventDefault();
        toast.info(`Opens ${href}`);
      }}
      {...props}
    >
      {children}
    </a>
  );
}

const taken = new Set(["selam.bekele@example.com"]);

export default function RegisterExample() {
  return (
    <LinkProvider linkComponent={PreviewLink}>
      <RegisterPage
        className="max-w-sm"
        onSubmit={async ({ name, email }) => {
          await wait(900);
          if (taken.has(email)) {
            throw new Error("An account already uses this email. Sign in instead.");
          }
          toast.success(`Welcome, ${name.split(" ")[0]}`, {
            description: `We sent a confirmation link to ${email}.`,
          });
        }}
        termsHref="/legal/terms"
        privacyHref="/legal/privacy"
        loginHref="/login"
        footnote="We'll never share your email. You can delete your account at any time."
      />
    </LinkProvider>
  );
}
