import { Pagination } from "@tibeb-ui/navigation";
import { formatNumber } from "@tibeb-ui/utils";
import { useState } from "react";

const TOTAL_ORDERS = 1_284;
const PAGE_SIZE = 25;
const totalPages = Math.ceil(TOTAL_ORDERS / PAGE_SIZE);

export default function PaginationExample() {
  const [page, setPage] = useState(1);
  const first = (page - 1) * PAGE_SIZE + 1;
  const last = Math.min(page * PAGE_SIZE, TOTAL_ORDERS);

  return (
    <div className="grid w-full justify-items-center gap-3">
      <Pagination totalPages={totalPages} page={page} onPageChange={setPage} />
      <p className="text-sm text-muted-foreground" aria-live="polite">
        Showing orders {formatNumber(first)}–{formatNumber(last)} of {formatNumber(TOTAL_ORDERS)}
      </p>
    </div>
  );
}
