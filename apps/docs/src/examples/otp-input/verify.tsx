import { toast } from "@tibeb-ui/feedback";
import { OTPInput } from "@tibeb-ui/forms";
import { useSound } from "@tibeb-ui/sound";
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
  Spinner,
} from "@tibeb-ui/ui";
import { CircleCheck, ShieldCheck } from "lucide-react";
import { useState } from "react";

type Status = "idle" | "checking" | "verified" | "wrong";

function wait(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

export default function OTPInputVerify() {
  const { play } = useSound();
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  async function verify(value: string) {
    setStatus("checking");
    await wait(700);
    const ok = value === "246810";
    setStatus(ok ? "verified" : "wrong");
    play(ok ? "success" : "error");
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader className="justify-items-center text-center">
        <span className="mb-2 flex size-10 items-center justify-center rounded-lg border bg-background text-muted-foreground shadow-xs">
          <ShieldCheck aria-hidden="true" className="size-5" />
        </span>
        <CardTitle>Confirm your payment</CardTitle>
        <CardDescription>ETB 2,450.00 to Selam Coffee, Bole branch</CardDescription>
      </CardHeader>
      <CardContent>
        <Field
          className="justify-items-center text-center"
          error={status === "wrong" ? "That code is not right. Check the SMS and try again." : null}
          disabled={status === "checking" || status === "verified"}
        >
          <FieldLabel>Payment confirmation code</FieldLabel>
          <OTPInput
            value={code}
            onValueChange={(next) => {
              setCode(next);
              if (status === "wrong") setStatus("idle");
            }}
            onComplete={(value) => void verify(value)}
            groups={[3, 3]}
            size="lg"
          />
          <FieldDescription>
            Sent by SMS to +251 91 *** 4412. Use 246810 to see the success state.
          </FieldDescription>
          <FieldError />
          <div aria-live="polite" className="flex min-h-control-sm items-center gap-2 text-sm">
            {status === "checking" ? (
              <>
                <Spinner size="sm" /> Checking the code…
              </>
            ) : status === "verified" ? (
              <span className="flex items-center gap-1.5 font-medium text-success-emphasis">
                <CircleCheck aria-hidden="true" className="size-4" /> ETB 2,450.00 paid to Selam
                Coffee
              </span>
            ) : (
              <>
                <span className="text-muted-foreground">No SMS?</span>
                <Button
                  variant="link"
                  size="sm"
                  className="px-0"
                  onClick={() => {
                    setCode("");
                    setStatus("idle");
                    toast.info("New code sent", {
                      description: "Check the SMS on +251 91 *** 4412.",
                    });
                  }}
                >
                  Resend code
                </Button>
              </>
            )}
          </div>
        </Field>
      </CardContent>
    </Card>
  );
}
