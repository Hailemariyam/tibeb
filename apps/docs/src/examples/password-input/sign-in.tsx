import { PasswordInput } from "@tibeb-ui/forms";
import { Field, FieldDescription, FieldLabel, Link } from "@tibeb-ui/ui";

export default function PasswordSignIn() {
  return (
    <div className="grid w-full max-w-sm gap-6">
      <Field>
        <div className="flex items-baseline justify-between gap-4">
          <FieldLabel>Password</FieldLabel>
          <Link href="#/components/password-input" className="text-sm">
            Forgot password?
          </Link>
        </div>
        <PasswordInput autoComplete="current-password" />
        <FieldDescription>Turn on Caps Lock and type to see the warning.</FieldDescription>
      </Field>
      <Field>
        <FieldLabel>Wi-Fi password for the shop</FieldLabel>
        {/* Shown by default: it is meant to be read out to customers. */}
        <PasswordInput defaultVisible defaultValue="buna-at-bole-2018" readOnly />
      </Field>
    </div>
  );
}
