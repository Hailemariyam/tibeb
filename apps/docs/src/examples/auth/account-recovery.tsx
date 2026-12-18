import { toast } from "@tibeb-ui/feedback";
import { AccountRecoveryPage, maskEmail, maskPhone, type RecoveryOption } from "@tibeb-ui/pages";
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

// What your API knows about each account. Only masked contact details reach the page.
const accounts: Record<string, RecoveryOption[]> = {
  "selam.bekele@example.com": [
    { id: "email", kind: "email", label: `Email ${maskEmail("selam.bekele@example.com")}` },
    { id: "sms", kind: "sms", label: `Text ${maskPhone("+251 911 234 412")}` },
    {
      id: "backup",
      kind: "backup-code",
      label: "Use a backup code",
      description: "One of the codes you saved when you turned on two-step verification.",
    },
  ],
};

export default function AccountRecoveryExample() {
  return (
    <LinkProvider linkComponent={PreviewLink}>
      <AccountRecoveryPage
        className="max-w-sm"
        onFindAccount={async (identifier) => {
          await wait(700);
          return accounts[identifier.toLowerCase()] ?? [];
        }}
        onSendCode={async (option) => {
          await wait(500);
          toast.info("Code sent", { description: `${option.label}. Demo: use 246810.` });
        }}
        onVerify={async (option, code) => {
          await wait(700);
          const expected = option.kind === "backup-code" ? "4F7K-29QX" : "246810";
          if (code.toUpperCase() !== expected) throw new Error("That code isn't right.");
        }}
        completeHref="/reset-password"
        loginHref="/login"
        supportHref="/support"
      />
    </LinkProvider>
  );
}
