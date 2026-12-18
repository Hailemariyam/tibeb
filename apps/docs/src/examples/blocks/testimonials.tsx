import { TestimonialSection } from "@tibeb-ui/blocks";

export default function TestimonialsExample() {
  return (
    <TestimonialSection
      className="rounded-lg border"
      eyebrow="Graduates"
      title="Where the 2025 cohort is now"
      testimonials={[
        {
          quote: "I was a pharmacist in Dessie. Now I build the ordering app pharmacies use.",
          name: "Selamawit Bekele",
          title: "Mobile developer, Harar Health",
          rating: 5,
        },
        {
          quote: "The placement turned into a job offer before the program ended.",
          name: "Abel Tadesse",
          title: "Backend engineer, Abay Bank",
          rating: 5,
        },
        {
          quote: "Pair programming every day taught me more than two years of tutorials.",
          name: "Liya Mekonnen",
          title: "Frontend engineer, Entoto Labs",
          rating: 4,
        },
      ]}
    />
  );
}
