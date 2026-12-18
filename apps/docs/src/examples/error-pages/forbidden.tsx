import { toast } from "@tibeb-ui/feedback";
import { ForbiddenPage } from "@tibeb-ui/pages";
import { type LinkComponentProps, LinkProvider } from "@tibeb-ui/ui";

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

export default function ForbiddenExample() {
  return (
    <LinkProvider linkComponent={PreviewLink}>
      <ForbiddenPage
        description="Payroll is limited to the finance team. Dawit Haile manages access to it."
        onRequestAccess={() => new Promise((resolve) => setTimeout(resolve, 800))}
        switchAccountHref="/switch-account"
      />
    </LinkProvider>
  );
}
