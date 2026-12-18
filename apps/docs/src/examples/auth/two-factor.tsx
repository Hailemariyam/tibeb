import { toast } from "@tibeb-ui/feedback";
import { maskPhone, TwoFactorPage } from "@tibeb-ui/pages";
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

export default function TwoFactorExample() {
  return (
    <LinkProvider linkComponent={PreviewLink}>
      <TwoFactorPage
        className="max-w-sm"
        methods={["app", "sms", "backup"]}
        smsDestination={maskPhone("+251 911 234 412")}
        onSendSms={() => wait(500)}
        onVerify={async ({ method, code, trustDevice }) => {
          await wait(700);
          const valid = method === "backup" ? code === "4F7K-29QX" : code === "135790";
          if (!valid) throw new Error("That code didn't work. Codes change every 30 seconds.");
          toast.success(trustDevice ? "Signed in and remembered for 30 days" : "Signed in");
        }}
        recoveryHref="/account-recovery"
      />
    </LinkProvider>
  );
}
