import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@tibeb-ui/data-display";
import { useEffect, useState } from "react";

const photos = [
  { src: "gallery/loom.svg", alt: "Wooden hand loom with a tibeb border half woven" },
  { src: "gallery/spices.svg", alt: "Bowls of berbere, mitmita and korerima seen from above" },
  { src: "gallery/netela.svg", alt: "White netela with a green, gold and red border" },
  { src: "gallery/mesob.svg", alt: "Woven mesob basket with red, black and yellow rings" },
  { src: "gallery/jebena.svg", alt: "Black clay jebena beside three small cups" },
];

export default function CarouselWithApi() {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setCurrent(api.selectedScrollSnap());
    api.on("select", onSelect);
    return () => {
      api.off("select", onSelect);
    };
  }, [api]);

  return (
    <div className="grid w-full max-w-md gap-3 px-12">
      <Carousel aria-label="From the workshop" setApi={setApi}>
        <CarouselContent>
          {photos.map((photo) => (
            <CarouselItem key={photo.src}>
              <img
                src={photo.src}
                alt={photo.alt}
                width={1200}
                height={900}
                className="aspect-4/3 w-full rounded-xl border bg-muted object-cover"
              />
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
        <CarouselDots className="mt-3" />
      </Carousel>
      <p className="text-center text-sm text-muted-foreground tabular-nums">
        Slide {current + 1} of {api?.scrollSnapList().length ?? photos.length}
      </p>
    </div>
  );
}
