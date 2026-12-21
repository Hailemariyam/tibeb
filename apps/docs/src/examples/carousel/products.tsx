import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@tibeb-ui/data-display";
import { Button } from "@tibeb-ui/ui";
import { Plus } from "lucide-react";

// Paths are relative to the page, so the images load wherever the docs are hosted.
const products = [
  { image: "netela", name: "Netela shawl", maker: "Woven in Shiro Meda", price: "2,400" },
  { image: "mesob", name: "Mesob basket", maker: "Woven in Harar", price: "3,200" },
  { image: "jebena", name: "Jebena coffee set", maker: "Fired in Gondar", price: "1,650" },
  { image: "gabi", name: "Gabi wrap", maker: "Woven in Dorze", price: "5,800" },
  { image: "kemis", name: "Habesha kemis", maker: "Embroidered in Addis Ababa", price: "14,500" },
  { image: "scarves", name: "Cotton scarves", maker: "Woven in Bahir Dar", price: "950" },
];

const alt: Record<string, string> = {
  netela: "White cotton netela with a green, gold and red tibeb border",
  mesob: "Woven mesob basket with a domed lid in red, black and yellow rings",
  jebena: "Black clay jebena beside three small cups on a round tray",
  gabi: "Three folded gabi wraps with blue, red and purple borders",
  kemis: "White habesha kemis with an embroidered front panel",
  scarves: "Five rolled cotton scarves in blue, green, gold, purple and red",
};

export default function CarouselProducts() {
  return (
    <Carousel aria-label="Handmade in Ethiopia" opts={{ align: "start" }} className="w-full">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div className="grid gap-1">
          <h3 className="text-lg font-semibold tracking-tight">Handmade in Ethiopia</h3>
          <p className="text-sm text-muted-foreground">New this week from six workshops.</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <CarouselPrevious placement="inline" />
          <CarouselNext placement="inline" />
        </div>
      </div>
      {/* A 4px margin inside the viewport keeps the card borders and shadows from being clipped. */}
      <CarouselContent viewportClassName="-m-1 p-1">
        {products.map((product) => (
          <CarouselItem key={product.name} className="sm:basis-1/2 lg:basis-1/3">
            <article className="overflow-hidden rounded-xl border bg-surface shadow-xs">
              <img
                src={`gallery/${product.image}.svg`}
                alt={alt[product.image]}
                width={1200}
                height={900}
                className="aspect-4/3 w-full bg-muted object-cover"
              />
              <div className="flex items-end justify-between gap-3 p-4">
                <div className="grid min-w-0 gap-0.5">
                  <h4 className="truncate font-medium">{product.name}</h4>
                  <p className="truncate text-sm text-muted-foreground">{product.maker}</p>
                  <p className="pt-1 text-sm font-semibold tabular-nums">ETB {product.price}</p>
                </div>
                <Button
                  size="icon-sm"
                  variant="secondary"
                  aria-label={`Add ${product.name} to cart`}
                  className="rounded-full"
                >
                  <Plus aria-hidden="true" />
                </Button>
              </div>
            </article>
          </CarouselItem>
        ))}
      </CarouselContent>
    </Carousel>
  );
}
