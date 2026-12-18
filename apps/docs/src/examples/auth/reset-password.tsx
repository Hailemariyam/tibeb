import { toast } from "@tibeb-ui/feedback";
import { ResetPasswordPage } from "@tibeb-ui/pages";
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

export default function ResetPasswordExample() {
  return (
    <LinkProvider linkComponent={PreviewLink}>
      <ResetPasswordPage
        className="max-w-sm"
        onSubmit={async ({ signOutEverywhere }) => {
          await wait(900);
          if (signOutEverywhere) toast.info("Signed out on 3 other devices");
        }}
        loginHref="/login"
      />
    </LinkProvider>
  );
}
