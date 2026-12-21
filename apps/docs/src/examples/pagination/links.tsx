import { Pagination } from "@tibeb-ui/navigation";

export default function PaginationLinks() {
  return (
    <Pagination
      totalPages={12}
      defaultPage={6}
      siblingCount={0}
      getPageHref={(page) => `#/components/pagination?page=${page}`}
    />
  );
}
