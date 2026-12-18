import { toast } from "@tibeb-ui/feedback";
import { SessionExpiredPage } from "@tibeb-ui/pages";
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

export default function SessionExpiredExample() {
  return (
    <LinkProvider linkComponent={PreviewLink}>
      <SessionExpiredPage
        className="max-w-sm"
        reason="inactive"
        user={{ name: "Selam Bekele", email: "selam.bekele@example.com" }}
        onUnlock={async (password) => {
          await wait(700);
          if (password !== "tibeb-demo") throw new Error("Wrong password. Demo: use tibeb-demo.");
          toast.success("Unlocked", { description: "Your unsaved changes are still here." });
        }}
        signInHref="/login"
      />
    </LinkProvider>
  );
}
