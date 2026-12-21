import { Pagination } from "@tibeb-ui/navigation";
import { DirectionScope } from "@tibeb-ui/ui";

export default function PaginationTranslated() {
  return (
    <div className="grid justify-items-center gap-6">
      <Pagination
        lang="am"
        totalPages={5}
        defaultPage={2}
        labels={{
          nav: "ገጾች",
          previous: "ቀዳሚ",
          next: "ቀጣይ",
          page: (page) => `ገጽ ${page}`,
        }}
      />
      <DirectionScope dir="rtl" lang="ar">
        <Pagination
          totalPages={5}
          defaultPage={2}
          labels={{
            nav: "الصفحات",
            previous: "السابق",
            next: "التالي",
            page: (page) => `الصفحة ${page}`,
          }}
        />
      </DirectionScope>
    </div>
  );
}
