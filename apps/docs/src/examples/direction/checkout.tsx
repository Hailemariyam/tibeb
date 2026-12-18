import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@tibeb-ui/navigation";
import type { Direction } from "@tibeb-ui/core";
import {
  Button,
  DirectionScope,
  Field,
  FieldDescription,
  FieldLabel,
  Input,
  Label,
  RadioGroup,
  RadioGroupItem,
  Slider,
} from "@tibeb-ui/ui";
import { ArrowRight, MapPin } from "lucide-react";
import { useId, useState } from "react";

const copy = {
  en: {
    dir: "ltr",
    lang: "en",
    home: "Home",
    orders: "Orders",
    order: "Order 5821",
    title: "Shipping details",
    city: "City",
    cityValue: "Addis Ababa",
    district: "District",
    districtValue: "Bole",
    districtHint: "Couriers deliver to the district office if no one is home.",
    method: "Delivery",
    standard: "Standard, 3 to 5 days",
    express: "Express, next day",
    tip: "Courier tip",
    back: "Back",
    next: "Continue to payment",
  },
  ar: {
    dir: "rtl",
    lang: "ar",
    home: "الرئيسية",
    orders: "الطلبات",
    order: "الطلب ٥٨٢١",
    title: "تفاصيل الشحن",
    city: "المدينة",
    cityValue: "أديس أبابا",
    district: "الحي",
    districtValue: "بولي",
    districtHint: "يسلّم المندوب الطلب إلى مكتب الحي إذا لم يكن أحد في المنزل.",
    method: "التوصيل",
    standard: "عادي، من ٣ إلى ٥ أيام",
    express: "سريع، في اليوم التالي",
    tip: "إكرامية المندوب",
    back: "رجوع",
    next: "المتابعة إلى الدفع",
  },
} satisfies Record<string, Record<string, string> & { dir: Direction }>;

type Language = keyof typeof copy;

export default function DirectionCheckout() {
  const [language, setLanguage] = useState<Language>("ar");
  const [tip, setTip] = useState([10]);
  const id = useId();
  const t = copy[language];

  return (
    <div className="grid w-full max-w-lg gap-4">
      <div role="group" aria-label="Preview language" className="flex gap-2">
        <Button
          size="sm"
          variant={language === "en" ? "soft" : "ghost"}
          aria-pressed={language === "en"}
          onClick={() => setLanguage("en")}
        >
          English (left to right)
        </Button>
        <Button
          size="sm"
          variant={language === "ar" ? "soft" : "ghost"}
          aria-pressed={language === "ar"}
          onClick={() => setLanguage("ar")}
        >
          <span lang="ar">العربية</span> (right to left)
        </Button>
      </div>

      <DirectionScope
        dir={t.dir}
        lang={t.lang}
        className="grid gap-5 rounded-xl border bg-surface p-card text-surface-foreground"
      >
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="#/foundations/direction">{t.home}</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="#/foundations/direction">{t.orders}</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{t.order}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <h3 className="text-lg">{t.title}</h3>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel>{t.city}</FieldLabel>
            <div className="relative">
              <MapPin
                aria-hidden="true"
                className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input defaultValue={t.cityValue} key={language} className="ps-9" />
            </div>
          </Field>
          <Field>
            <FieldLabel>{t.district}</FieldLabel>
            <Input defaultValue={t.districtValue} key={language} />
            <FieldDescription>{t.districtHint}</FieldDescription>
          </Field>
        </div>

        <div className="grid gap-2">
          <p id={`${id}-method`} className="text-sm font-medium">
            {t.method}
          </p>
          <RadioGroup
            aria-labelledby={`${id}-method`}
            defaultValue="standard"
            orientation="horizontal"
          >
            {(["standard", "express"] as const).map((method) => (
              <div key={method} className="flex items-center gap-2">
                <RadioGroupItem id={`${id}-${method}`} value={method} />
                <Label htmlFor={`${id}-${method}`}>{t[method]}</Label>
              </div>
            ))}
          </RadioGroup>
        </div>

        <div className="grid gap-3">
          <div className="flex justify-between text-sm">
            <span id={`${id}-tip`} className="font-medium">
              {t.tip}
            </span>
            <span className="tabular-nums">{tip[0]}%</span>
          </div>
          <Slider
            aria-labelledby={`${id}-tip`}
            value={tip}
            onValueChange={setTip}
            max={20}
            step={5}
          />
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline">{t.back}</Button>
          <Button endIcon={<ArrowRight className="rtl:rotate-180" />}>{t.next}</Button>
        </div>
      </DirectionScope>
    </div>
  );
}
