import { Progress } from "@tibeb-ui/ui";

const plans = [
  { label: "Invoices this month", used: 38, limit: 100, unit: "", size: "sm" as const },
  { label: "Photo storage", used: 7.4, limit: 10, unit: " GB", size: "md" as const },
  { label: "SMS credits", used: 940, limit: 1000, unit: "", size: "lg" as const },
];

export default function ProgressStorage() {
  return (
    <div className="grid w-full max-w-md gap-5">
      {plans.map((plan) => {
        const ratio = plan.used / plan.limit;
        // Warn as the limit gets close, and say so in words as well as color.
        const tone = ratio >= 0.9 ? "destructive" : ratio >= 0.7 ? "warning" : "primary";
        return (
          <div key={plan.label} className="grid gap-2">
            <div className="flex items-baseline justify-between gap-4 text-sm">
              <span id={`plan-${plan.size}`} className="font-medium">
                {plan.label}
              </span>
              <span className="text-muted-foreground tabular-nums">
                {plan.used}
                {plan.unit} of {plan.limit}
                {plan.unit}
                {ratio >= 0.9 ? " · almost full" : ""}
              </span>
            </div>
            <Progress
              aria-labelledby={`plan-${plan.size}`}
              value={plan.used}
              max={plan.limit}
              tone={tone}
              size={plan.size}
            />
          </div>
        );
      })}
    </div>
  );
}
