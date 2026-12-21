import { Button, ButtonGroup, IconButton } from "@tibeb-ui/ui";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";

const pages = [1, 2, 3, 4, 5];

export default function ButtonGroupNested() {
  const [page, setPage] = useState(2);

  return (
    <div className="grid justify-items-center gap-3">
      <ButtonGroup aria-label="Pagination">
        <ButtonGroup>
          <IconButton
            label="Previous page"
            variant="outline"
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
          >
            <ChevronLeft className="rtl:rotate-180" />
          </IconButton>
        </ButtonGroup>
        <ButtonGroup aria-label="Pages">
          {pages.map((number) => (
            <Button
              key={number}
              variant="outline"
              aria-current={number === page ? "page" : undefined}
              aria-label={`Page ${number}`}
              className="w-control-md px-0 aria-[current=page]:bg-muted aria-[current=page]:font-semibold"
              onClick={() => setPage(number)}
            >
              {number}
            </Button>
          ))}
        </ButtonGroup>
        <ButtonGroup>
          <IconButton
            label="Next page"
            variant="outline"
            disabled={page === pages.length}
            onClick={() => setPage(page + 1)}
          >
            <ChevronRight className="rtl:rotate-180" />
          </IconButton>
        </ButtonGroup>
      </ButtonGroup>
      <p className="text-sm text-muted-foreground">
        Page {page} of {pages.length} · 48 orders from Hawassa
      </p>
    </div>
  );
}
