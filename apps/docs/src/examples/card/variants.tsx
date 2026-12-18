import { Card, CardDescription, CardHeader, CardTitle } from "@tibeb-ui/ui";

const variants = [
  { variant: "elevated", description: "Border and shadow. The default." },
  { variant: "outline", description: "Border only, for dense layouts." },
  { variant: "filled", description: "A muted fill without a border." },
] as const;

export default function CardVariants() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-3">
      {variants.map(({ variant, description }) => (
        <Card key={variant} variant={variant}>
          <CardHeader>
            <CardTitle className="capitalize">{variant}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </CardHeader>
        </Card>
      ))}
    </div>
  );
}
