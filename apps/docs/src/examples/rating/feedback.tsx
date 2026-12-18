import { Rating } from "@tibeb-ui/forms";
import { Button, Field, FieldDescription, FieldError, FieldLabel } from "@tibeb-ui/ui";
import { useState, type FormEvent } from "react";

const words = ["Poor", "Fair", "Good", "Very good", "Excellent"];

export default function RatingFeedback() {
  const [service, setService] = useState<number | null>(null);
  const [error, setError] = useState<string>();
  const [sent, setSent] = useState("");

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (!data.get("service")) {
      setError("Choose from 1 to 5 stars.");
      return;
    }
    setError(undefined);
    setSent(
      `Thank you. Service ${String(data.get("service"))}, wait ${String(data.get("wait") ?? "not rated")}.`,
    );
  };

  return (
    <form
      className="grid w-full max-w-md gap-5"
      aria-label="Branch visit survey"
      onSubmit={submit}
      noValidate
    >
      <Field required error={error}>
        <FieldLabel>How was the service at Bole branch?</FieldLabel>
        <Rating
          name="service"
          value={service}
          onValueChange={(value) => {
            setService(value);
            if (value !== null) setError(undefined);
          }}
          itemLabels={words}
          showValue
          size="lg"
        />
        <FieldError />
      </Field>
      <Field>
        <FieldLabel>How was the waiting time?</FieldLabel>
        <Rating name="wait" precision={0.5} showValue />
        <FieldDescription>
          Half stars allowed. Choose a star again, or press Delete, to clear.
        </FieldDescription>
      </Field>
      <div className="flex items-center gap-3">
        <Button type="submit">Send feedback</Button>
        <p role="status" className="text-sm text-muted-foreground">
          {sent}
        </p>
      </div>
    </form>
  );
}
