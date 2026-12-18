import { FeatureSection } from "@tibeb-ui/blocks";
import { BookOpen, Briefcase, Code2, GraduationCap, Laptop, Users } from "lucide-react";

export default function FeaturesExample() {
  return (
    <FeatureSection
      className="rounded-lg border"
      eyebrow="The program"
      title="Built around the job, not the textbook"
      description="Every week ends with something shipped, reviewed by an engineer who does it for a living."
      columns={3}
      features={[
        {
          icon: <Code2 />,
          title: "Real projects",
          description: "Build the apps local companies need: payments, logistics, clinics.",
        },
        {
          icon: <Users />,
          title: "Cohorts of 24",
          description: "Small groups, pair programming every day and a mentor for every six.",
        },
        {
          icon: <Laptop />,
          title: "A laptop to keep",
          description: "Every student gets a laptop and a data plan for the whole program.",
        },
        {
          icon: <BookOpen />,
          title: "Amharic and English",
          description: "Lessons in both languages, with notes and recordings for each class.",
        },
        {
          icon: <Briefcase />,
          title: "Paid placements",
          description: "The last three months are paid work at one of 30 partner companies.",
        },
        {
          icon: <GraduationCap />,
          title: "Recognised certificate",
          description: "Accredited by the Ministry of Education and partner universities.",
        },
      ]}
    />
  );
}
