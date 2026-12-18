import { Stepper } from "@tibeb-ui/navigation";
import { Button } from "@tibeb-ui/ui";
import { useState } from "react";

const steps = [
  { title: "Business", description: "Name and TIN" },
  { title: "Contact", description: "Who we call" },
  { title: "Payout", description: "Bank account" },
  { title: "Review", description: "Check and submit" },
];

export default function StepperHorizontal() {
  const [current, setCurrent] = useState(1);
  return (
    <div className="grid w-full gap-6">
      <Stepper steps={steps} current={current} onStepSelect={setCurrent} />
      <div className="flex justify-between gap-3">
        <Button
          variant="outline"
          disabled={current === 0}
          onClick={() => setCurrent((step) => step - 1)}
        >
          Back
        </Button>
        <Button disabled={current === steps.length} onClick={() => setCurrent((step) => step + 1)}>
          {current >= steps.length - 1 ? "Finish" : "Next step"}
        </Button>
      </div>
    </div>
  );
}
