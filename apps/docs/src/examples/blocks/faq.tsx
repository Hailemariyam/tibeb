import { FaqSection } from "@tibeb-ui/blocks";

export default function FaqExample() {
  return (
    <FaqSection
      className="rounded-lg border"
      title="Admissions questions"
      description="Answers to what applicants ask most."
      items={[
        {
          question: "Do I need to know how to code already?",
          answer: "No. The first month starts from zero; we look for persistence, not experience.",
        },
        {
          question: "How do scholarships work?",
          answer:
            "Scholarships are based on household income. They cover tuition, and the stipend covers transport.",
        },
        {
          question: "Can I keep my job during the program?",
          answer:
            "Classes run 9:00 to 17:00 on weekdays, so most students take leave or study full time.",
        },
        {
          question: "What happens after the placement?",
          answer:
            "Most partners make an offer at the end; our careers team helps everyone else find work.",
        },
      ]}
    />
  );
}
