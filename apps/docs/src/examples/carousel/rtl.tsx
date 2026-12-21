import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@tibeb-ui/data-display";
import { DirectionScope } from "@tibeb-ui/ui";
import { MapPin } from "lucide-react";

const cities = [
  { name: "أديس أبابا", text: "العاصمة، ومقر الاتحاد الأفريقي ومتاحف كثيرة." },
  { name: "لاليبيلا", text: "كنائس منحوتة في الصخر منذ القرن الثاني عشر." },
  { name: "بحر دار", text: "مدينة هادئة على بحيرة تانا، قرب شلالات النيل الأزرق." },
  { name: "هرر", text: "مدينة مسوّرة قديمة بأزقة ملونة وأسواق عامرة." },
];

const labels = {
  previous: "الشريحة السابقة",
  next: "الشريحة التالية",
  slide: (position: number, total: number) => `${position} من ${total}`,
  announcement: (position: number, total: number) => `الشريحة ${position} من ${total}`,
  dots: "اختر شريحة",
  goTo: (position: number) => `الانتقال إلى الشريحة ${position}`,
};

export default function CarouselRtl() {
  return (
    <DirectionScope dir="rtl" lang="ar" className="w-full max-w-md px-12">
      <Carousel aria-label="مدن إثيوبية" labels={labels}>
        <CarouselContent>
          {cities.map((city) => (
            <CarouselItem key={city.name}>
              <div className="grid gap-2 rounded-xl border bg-surface p-5">
                <p className="flex items-center gap-2 font-semibold">
                  <MapPin aria-hidden="true" className="size-4 text-primary" />
                  {city.name}
                </p>
                <p className="text-sm leading-6 text-muted-foreground">{city.text}</p>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
        <CarouselDots className="mt-3" />
      </Carousel>
    </DirectionScope>
  );
}
