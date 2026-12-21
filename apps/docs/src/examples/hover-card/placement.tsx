import { HoverCard, HoverCardContent, HoverCardTrigger } from "@tibeb-ui/overlays";
import { buttonVariants } from "@tibeb-ui/ui";

const cities = [
  { name: "Gondar", side: "top", fact: "The castles of the Fasil Ghebbi royal enclosure." },
  { name: "Harar", side: "right", fact: "A walled old city of narrow lanes and coffee." },
  { name: "Hawassa", side: "bottom", fact: "A lakeside city in the Rift Valley." },
  { name: "Aksum", side: "left", fact: "The ancient capital and its granite stelae." },
] as const;

export default function HoverCardPlacement() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {cities.map((city) => (
        <HoverCard key={city.name}>
          <HoverCardTrigger
            href="#/components/hover-card"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            {city.name}
          </HoverCardTrigger>
          <HoverCardContent side={city.side} arrow className="w-56">
            <p className="flex flex-wrap items-baseline justify-between gap-x-2">
              <span className="font-semibold">{city.name}</span>
              <code className="font-mono text-xs text-muted-foreground">side="{city.side}"</code>
            </p>
            <p className="mt-1 text-muted-foreground">{city.fact}</p>
          </HoverCardContent>
        </HoverCard>
      ))}
    </div>
  );
}
