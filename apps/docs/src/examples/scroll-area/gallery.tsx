import { ScrollArea } from "@tibeb-ui/ui";

// Paths are relative to the page, so the images load wherever the docs are hosted.
const works = [
  {
    src: "gallery/loom.svg",
    title: "Border in progress",
    artist: "Almaz T.",
    alt: "Wooden hand loom with a blue, gold and green tibeb border half woven",
  },
  {
    src: "gallery/netela.svg",
    title: "Morning netela",
    artist: "Dawit B.",
    alt: "White cotton netela with a green, gold and red tibeb border and a fringed edge",
  },
  {
    src: "gallery/mesob.svg",
    title: "Harar mesob",
    artist: "Hiwot A.",
    alt: "Woven mesob basket with a domed lid in red, black and yellow zigzag rings",
  },
  {
    src: "gallery/jebena.svg",
    title: "Buna for three",
    artist: "Yonas G.",
    alt: "Black clay jebena coffee pot beside three small steaming cups on a round tray",
  },
  {
    src: "gallery/scarves.svg",
    title: "Five colours",
    artist: "Meron K.",
    alt: "Five rolled cotton scarves in blue, green, gold, purple and red",
  },
  {
    src: "gallery/spices.svg",
    title: "Market bowls",
    artist: "Selam W.",
    alt: "Three bowls seen from above holding red berbere, orange mitmita and brown korerima",
  },
  {
    src: "gallery/gabi.svg",
    title: "Highland gabi",
    artist: "Bereket H.",
    alt: "Three folded gabi wraps with blue, red and purple borders, stacked on a wooden bench",
  },
];

export default function ScrollAreaGallery() {
  return (
    <div className="w-full max-w-2xl min-w-0 space-y-3">
      <div>
        <h3 className="text-sm font-semibold">Shiro Meda open studios</h3>
        <p className="text-sm text-muted-foreground">Seven works from weavers and potters, 2026</p>
      </div>
      <ScrollArea
        orientation="horizontal"
        aria-label="Works in the open studios"
        className="rounded-xl border bg-surface"
      >
        <ul className="flex w-max gap-4 p-4">
          {works.map((work) => (
            <li key={work.src} className="w-40 shrink-0 sm:w-44">
              <img
                src={work.src}
                alt={work.alt}
                width={1200}
                height={900}
                loading="lazy"
                className="aspect-[4/3] w-full rounded-lg border object-cover"
              />
              <p className="mt-2 truncate text-sm font-medium">{work.title}</p>
              <p className="text-xs text-muted-foreground">{work.artist}</p>
            </li>
          ))}
        </ul>
      </ScrollArea>
    </div>
  );
}
