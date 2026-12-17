import { toast } from "@tibeb/feedback";
import { ServerErrorPage } from "@tibeb/pages";
import { type LinkComponentProps, LinkProvider } from "@tibeb/ui";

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

export default function ServerErrorExample() {
  return (
    <LinkProvider linkComponent={PreviewLink}>
      <ServerErrorPage
        onRetry={() => toast.info("Loads the page again")}
        reference="req_9c2e71f4b8"
        statusHref="/status"
      />
    </LinkProvider>
  );
}
