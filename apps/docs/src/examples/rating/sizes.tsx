import { Rating } from "@tibeb-ui/forms";
import { Field, FieldLabel } from "@tibeb-ui/ui";
import { Coffee } from "lucide-react";

const amharicWords = ["ደካማ", "መካከለኛ", "ጥሩ", "በጣም ጥሩ", "እጅግ በጣም ጥሩ"];

export default function RatingSizes() {
  return (
    <div className="grid w-full max-w-md gap-8">
      <div className="grid gap-3">
        {(["sm", "md", "lg"] as const).map((size) => (
          <div key={size} className="flex items-center justify-between gap-4">
            <span className="text-sm text-muted-foreground">size {size}</span>
            <Rating readOnly value={4.2} size={size} showValue />
          </div>
        ))}
      </div>
      <Field>
        <FieldLabel>How was the coffee ceremony?</FieldLabel>
        {/* Name the choices after the glyph: "4 cups", not "4 stars". */}
        <Rating
          name="ceremony"
          icon={Coffee}
          defaultValue={4}
          size="lg"
          labels={{ item: (value) => `${value} ${value === 1 ? "cup" : "cups"}` }}
        />
      </Field>
      {/* Amharic is written left to right, so it needs only lang. */}
      <Field lang="am">
        <FieldLabel>አገልግሎቱ እንዴት ነበር?</FieldLabel>
        <Rating
          name="service-am"
          defaultValue={3}
          itemLabels={amharicWords}
          showValue
          labels={{ item: (value, _max, word) => `${value} ኮከብ${word ? `፣ ${word}` : ""}` }}
        />
      </Field>
    </div>
  );
}
