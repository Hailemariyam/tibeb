import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@tibeb-ui/data-display";
import { CalendarDays } from "lucide-react";

const events = [
  { date: "Meskerem 17", title: "Meskel bonfire at the square", place: "Addis Ababa" },
  { date: "Tikimt 2", title: "Weavers' market opens", place: "Shiro Meda" },
  { date: "Hidar 12", title: "Coffee roasting workshop", place: "Hawassa" },
  { date: "Tahsas 29", title: "Genna lunch for the team", place: "Bahir Dar" },
  { date: "Tir 11", title: "Timket procession", place: "Gondar" },
];

export default function CarouselVertical() {
  return (
    <Carousel
      aria-label="Upcoming events"
      orientation="vertical"
      opts={{ align: "start" }}
      className="my-12 w-full max-w-sm"
    >
      <CarouselContent className="-mt-3 h-60">
        {events.map((event) => (
          <CarouselItem key={event.title} className="basis-1/2 pt-3">
            <div className="flex h-full items-center gap-4 rounded-xl border bg-surface p-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary-emphasis">
                <CalendarDays aria-hidden="true" className="size-5" />
              </span>
              <div className="grid min-w-0 gap-0.5">
                <p className="truncate font-medium">{event.title}</p>
                <p className="text-sm text-muted-foreground">
                  {event.date} · {event.place}
                </p>
              </div>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  );
}
