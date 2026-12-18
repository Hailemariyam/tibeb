import { toast } from "@tibeb-ui/feedback";
import { maskPhone, OtpVerificationPage } from "@tibeb-ui/pages";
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

export default function OtpExample() {
  return (
    <LinkProvider linkComponent={PreviewLink}>
      <OtpVerificationPage
        className="max-w-sm"
        destination={maskPhone("+251 911 234 412")}
        onVerify={async (code) => {
          await wait(700);
          if (code !== "246810")
            throw new Error("That code isn't right. Check the SMS and try again.");
          toast.success("Phone number confirmed");
        }}
        onResend={async () => {
          await wait(500);
          toast.info("New code sent", { description: "Demo: use 246810." });
        }}
        changeDestinationHref="/account/phone"
      />
    </LinkProvider>
  );
}
