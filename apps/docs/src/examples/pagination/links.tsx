import { Pagination } from "@tibeb-ui/navigation";

export default function PaginationLinks() {
  return (
    <div className="grid justify-items-center gap-6">
      <Pagination
        totalPages={12}
        defaultPage={6}
        siblingCount={0}
        size="sm"
        getPageHref={(page) => `#/components/pagination?page=${page}`}
      />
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
    </div>
  );
}
