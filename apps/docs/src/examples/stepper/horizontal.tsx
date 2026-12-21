import { Stepper } from "@tibeb-ui/navigation";
import { Button } from "@tibeb-ui/ui";
import { useState } from "react";

const steps = [
  {
    title: "Business",
    description: "Name and TIN",
    body: "Tell us the registered name of your business and its TIN.",
  },
  {
    title: "Contact",
    description: "Who we call",
    body: "Add the person we call about payouts and disputes.",
  },
  {
    title: "Payout",
    description: "Bank account",
    body: "Choose the bank account that receives your money.",
  },
  {
    title: "Review",
    description: "Check and submit",
    body: "Check everything, then submit for a one-day review.",
  },
];

export default function StepperHorizontal() {
  const [current, setCurrent] = useState(1);
  const done = current === steps.length;

  return (
    <div className="grid w-full gap-6 rounded-lg border bg-surface p-5 shadow-xs sm:p-6">
      <Stepper
        aria-label="Merchant sign-up"
        steps={steps}
        current={current}
        onStepSelect={setCurrent}
      />
      <div className="grid min-h-16 gap-1 border-t pt-5">
        <h3 className="font-semibold">{done ? "Submitted" : steps[current]?.title}</h3>
        <p className="text-sm text-muted-foreground">
          {done ? "We review new merchants within one business day." : steps[current]?.body}
        </p>
      </div>
      <div className="flex justify-between gap-3">
        <Button
          variant="outline"
          disabled={current === 0}
          onClick={() => setCurrent((step) => step - 1)}
        >
          Back
        </Button>
        <Button disabled={done} onClick={() => setCurrent((step) => step + 1)}>
          {current >= steps.length - 1 ? "Submit" : "Next step"}
        </Button>
      </div>
    </div>
  );
}
