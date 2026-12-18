import { Stepper } from "@tibeb-ui/navigation";

const steps = [
  { title: "Order placed", description: "12 Dec, 09:14 · Bole, Addis Ababa" },
  { title: "Packed", description: "12 Dec, 11:40 · Bole distribution center" },
  { title: "Out for delivery", description: "With Hana Girma · expected by 15:00" },
  { title: "Delivered", description: "Signature required" },
];

export default function StepperVertical() {
  return (
    <Stepper
      aria-label="Delivery DLV-3307 progress"
      orientation="vertical"
      steps={steps}
      current={2}
      className="w-full max-w-sm"
    />
  );
}
