import { toast } from "@tibeb-ui/feedback";
import { EmailVerificationPage, type EmailVerificationStatus } from "@tibeb-ui/pages";
import {
  Label,
  type LinkComponentProps,
  LinkProvider,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@tibeb-ui/ui";
import { useState } from "react";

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

const statuses: Record<EmailVerificationStatus, string> = {
  pending: "Waiting for the click",
  verifying: "Checking the link",
  verified: "Confirmed",
  expired: "Link expired",
  failed: "Link not valid",
};

export default function EmailVerificationExample() {
  // Your app sets the status: "pending" after sign-up, then from the link's token check.
  const [status, setStatus] = useState<EmailVerificationStatus>("pending");
  return (
    <div className="grid w-full max-w-sm gap-8">
      {/* A preview control, kept apart from the page itself. */}
      <div className="flex items-center justify-between gap-3 border-b pb-4">
        <Label htmlFor="email-verification-status">Status</Label>
        <Select
          value={status}
          onValueChange={(value) => setStatus(value as EmailVerificationStatus)}
        >
          <SelectTrigger id="email-verification-status" size="sm" className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(statuses).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <LinkProvider linkComponent={PreviewLink}>
        <EmailVerificationPage
          status={status}
          email="selam.bekele@example.com"
          onResend={() => {
            toast.info("Confirmation link sent");
            if (status !== "pending") setStatus("pending");
          }}
          continueHref="/onboarding"
          changeEmailHref="/account/email"
          supportHref="/support"
        />
      </LinkProvider>
    </div>
  );
}
