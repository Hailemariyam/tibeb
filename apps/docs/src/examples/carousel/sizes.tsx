import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@tibeb-ui/data-display";

// The Ge'ez numerals one to eight, with their Arabic digits.
const numerals = ["፩", "፪", "፫", "፬", "፭", "፮", "፯", "፰"];

export default function CarouselSizes() {
  return (
    <div className="grid w-full max-w-xl gap-10 px-12">
      <Carousel aria-label="Two at a time" opts={{ align: "start", slidesToScroll: "auto" }}>
        <CarouselContent className="-ms-3">
          {numerals.map((numeral, index) => (
            <CarouselItem key={numeral} className="basis-1/2 ps-3">
              <Tile numeral={numeral} digit={index + 1} />
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
      <Carousel aria-label="Three at a time" opts={{ align: "start" }}>
        <CarouselContent className="-ms-2">
          {numerals.map((numeral, index) => (
            <CarouselItem key={numeral} className="basis-1/3 ps-2">
              <Tile numeral={numeral} digit={index + 1} />
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </div>
  );
}

function Tile({ numeral, digit }: { numeral: string; digit: number }) {
  return (
    <div className="flex h-28 flex-col items-center justify-center gap-1 rounded-xl border bg-surface">
      <span lang="am" className="text-3xl font-semibold">
        {numeral}
      </span>
      <span className="text-xs text-muted-foreground tabular-nums">{digit}</span>
    </div>
  );
}
