import { Rating } from "@tibeb-ui/forms";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Textarea,
} from "@tibeb-ui/ui";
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
    <form aria-label="Branch visit survey" onSubmit={submit} noValidate className="w-full max-w-md">
      <Card>
        <CardHeader>
          <CardTitle>Rate your visit</CardTitle>
          <CardDescription>Bole branch, today at 10:40. It takes ten seconds.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6">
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
          <Field>
            <FieldLabel>Anything we could do better?</FieldLabel>
            <Textarea name="comment" autoResize placeholder="Optional" />
          </Field>
        </CardContent>
        <CardFooter className="flex-wrap gap-3">
          <Button type="submit">Send feedback</Button>
          <p role="status" className="text-sm text-muted-foreground">
            {sent}
          </p>
        </CardFooter>
      </Card>
    </form>
  );
}
