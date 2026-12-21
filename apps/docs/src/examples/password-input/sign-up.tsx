import { PasswordInput, PasswordStrength, checkPassword } from "@tibeb-ui/forms";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Input,
} from "@tibeb-ui/ui";
import { useState, type FormEvent } from "react";

export default function PasswordSignUp() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!checkPassword(password).valid) {
      setError("Meet every requirement below.");
      return;
    }
    setError(null);
    setSaved(true);
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Create your account</CardTitle>
        <CardDescription>Run your shop's sales, stock and payouts in one place.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} noValidate aria-label="Create your account" className="grid gap-5">
          <Field>
            <FieldLabel>Work email</FieldLabel>
            <Input type="email" autoComplete="email" placeholder="name@company.example" />
          </Field>
          <div className="grid gap-3">
            <Field error={error}>
              <FieldLabel>New password</FieldLabel>
              <PasswordInput
                autoComplete="new-password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setSaved(false);
                }}
              />
              <FieldDescription>
                A passphrase of four random words is strong and easy to type.
              </FieldDescription>
              <FieldError />
            </Field>
            <PasswordStrength value={password} />
          </div>
          <Button type="submit" className="w-full">
            Create account
          </Button>
          <p role="status" className="text-center text-sm text-success-emphasis empty:hidden">
            {saved ? "Account created. Check your email to confirm it." : null}
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
