import { toast } from "@tibeb-ui/feedback";
import { ForgotPasswordPage } from "@tibeb-ui/pages";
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

export default function ForgotPasswordExample() {
  return (
    <LinkProvider linkComponent={PreviewLink}>
      <ForgotPasswordPage
        className="max-w-sm"
        // Your API sends the link. Resolve for unknown emails too, so the page never reveals
        // which emails have an account.
        onSubmit={() => wait(800)}
        loginHref="/login"
        resendCooldown={20}
      />
    </LinkProvider>
  );
}
