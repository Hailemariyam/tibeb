import { toast } from "@tibeb-ui/feedback";
import { AuthErrorPage, type AuthErrorKind, type AuthErrorPageProps } from "@tibeb-ui/pages";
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

// Locked accounts reopen 15 minutes after the page loads.
const unlockAt = Date.now() + 15 * 60_000;

// What your auth callback knows about each failure.
const errors: Record<AuthErrorKind, { label: string; props: Partial<AuthErrorPageProps> }> = {
  "account-locked": { label: "Too many attempts", props: { unlockAt } },
  "link-expired": { label: "Sign-in link expired", props: { reference: "req_51b0e8d4" } },
  "access-denied": { label: "Access denied", props: { reference: "req_a29c7f10" } },
  provider: {
    label: "Provider failed",
    props: { code: "oauth_state_mismatch", reference: "req_7f3a91c2" },
  },
  unknown: { label: "Something else", props: { code: "AUTH-500", reference: "req_e0d4b6a3" } },
};

export default function AuthErrorExample() {
  const [kind, setKind] = useState<AuthErrorKind>("account-locked");
  return (
    <div className="grid w-full max-w-sm gap-8">
      {/* A preview control, kept apart from the page itself. */}
      <div className="flex items-center justify-between gap-3 border-b pb-4">
        <Label htmlFor="auth-error-kind">Error</Label>
        <Select value={kind} onValueChange={(value) => setKind(value as AuthErrorKind)}>
          <SelectTrigger id="auth-error-kind" size="sm" className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(errors).map(([value, { label }]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <LinkProvider linkComponent={PreviewLink}>
        <AuthErrorPage
          kind={kind}
          {...errors[kind].props}
          onRetry={() => toast.info("Trying again…")}
          signInHref="/login"
          supportHref="/support"
        />
      </LinkProvider>
    </div>
  );
}
