import { HoverCard, HoverCardContent, HoverCardTrigger } from "@tibeb-ui/overlays";
import { Link } from "@tibeb-ui/ui";

const articles = [
  {
    title: "Slow coffee: a morning in a Hawassa jebena workshop",
    image: "gallery/jebena.svg",
    summary:
      "Potters by Lake Hawassa still shape every jebena by hand. We spent a morning at the wheel and the kiln.",
    minutes: 8,
    date: "12 Nov 2026",
  },
  {
    title: "The weavers bringing tibeb borders back to Bahir Dar",
    image: "gallery/loom.svg",
    summary:
      "A cooperative of twelve weavers is reviving hand-loomed borders, one netela at a time.",
    minutes: 6,
    date: "3 Nov 2026",
  },
  {
    title: "A spice merchant's guide to berbere, mitmita and korerima",
    image: "gallery/spices.svg",
    summary: "What goes into each blend, how to store it, and why freshly ground always wins.",
    minutes: 5,
    date: "28 Oct 2026",
  },
];

export default function HoverCardLinkPreview() {
  return (
    <div className="w-full max-w-md">
      <p className="text-sm font-medium">Reading list</p>
      <ul className="mt-3 divide-y rounded-lg border bg-surface">
        {articles.map((article) => (
          <li key={article.title} className="grid gap-1 px-4 py-3 text-sm">
            <HoverCard>
              <HoverCardTrigger asChild>
                <Link href="#/components/hover-card" className="justify-self-start">
                  {article.title}
                </Link>
              </HoverCardTrigger>
              <HoverCardContent align="start" className="w-80 overflow-hidden p-0">
                <img src={article.image} alt="" className="aspect-[2/1] w-full object-cover" />
                <div className="grid gap-1.5 p-4">
                  <p className="text-xs text-muted-foreground">entoto-review.example</p>
                  <p className="leading-snug font-semibold">{article.title}</p>
                  <p className="line-clamp-2 text-muted-foreground">{article.summary}</p>
                  <p className="text-xs text-muted-foreground">
                    {article.minutes} min read · {article.date}
                  </p>
                </div>
              </HoverCardContent>
            </HoverCard>
            <span className="text-xs text-muted-foreground">
              Entoto Review · {article.minutes} min read
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
