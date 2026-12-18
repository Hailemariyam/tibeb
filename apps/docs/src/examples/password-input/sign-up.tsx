import { PasswordInput, PasswordStrength, checkPassword } from "@tibeb-ui/forms";
import { Button, Field, FieldDescription, FieldError, FieldLabel } from "@tibeb-ui/ui";
import { useState, type FormEvent } from "react";

export default function PasswordSignUp() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!checkPassword(password).valid) {
      setError("Meet every requirement below");
      return;
    }
    setError(null);
    setSaved(true);
  }

  return (
    <form onSubmit={submit} noValidate className="grid w-full max-w-sm gap-4">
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
        <FieldDescription>Long passphrases are strongest, like four random words.</FieldDescription>
        <FieldError />
      </Field>
      <PasswordStrength value={password} />
      <Button type="submit">Save password</Button>
      <p role="status" className="text-sm text-success-emphasis empty:hidden">
        {saved ? "Password saved." : null}
      </p>
    </form>
  );
}
