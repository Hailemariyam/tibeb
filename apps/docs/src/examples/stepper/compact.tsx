import { Stepper } from "@tibeb-ui/navigation";

const steps = [
  { title: "Cart" },
  { title: "Delivery" },
  { title: "Payment" },
  { title: "Confirm" },
];

export default function StepperCompact() {
  const current = 2;
  return (
    // In a narrow column only the markers fit, so the current title is shown below them.
    <div className="grid w-full max-w-xs gap-3 rounded-lg border bg-surface p-4 shadow-xs">
      <Stepper aria-label="Checkout" steps={steps} current={current} />
      <p className="text-sm">
        <span className="text-muted-foreground">
          Step {current + 1} of {steps.length}:
        </span>{" "}
        <span className="font-medium">{steps[current]?.title}</span>
      </p>
    </div>
  );
}
